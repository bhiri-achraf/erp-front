import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { UserResponse, UserRole } from '../../../core/auth/auth.models';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { RolesDialogComponent } from '../roles-dialog/roles-dialog.component';
import { ROLES, UsersApi } from '../users.api';

@Component({
  selector: 'app-user-list',
  imports: [
    DatePipe,
    RouterLink,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    RolesDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class UserListComponent {
  private readonly api = inject(UsersApi);
  private readonly auth = inject(AuthService);
  protected readonly me = this.auth.user;
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));

  // the green message; the create form sends the first one when it brings us here
  protected readonly notice = signal<string | undefined>(
    inject(Router).currentNavigation()?.extras.state?.['notice'],
  );

  // the user whose roles are being changed; null = the window is closed
  protected readonly editing = signal<UserResponse | null>(null);

  protected readonly table = new TableState<UserResponse>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in UserService.java
  protected readonly columns: TableColumn[] = [
    { key: 'fullName', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true, class: 'max-md:hidden' },
    { key: 'roles', label: 'Roles' },
    { key: 'active', label: 'Account', class: 'max-sm:hidden' },
    { key: 'lastLoginAt', label: 'Last login', class: 'max-lg:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ];

  protected edit(user: UserResponse): void {
    this.notice.set(undefined);
    this.editing.set(user);
  }

  protected rolesSaved(user: UserResponse): void {
    this.notice.set(`The roles of ${user.fullName} are saved.`);
    this.table.reload();
    if (user.id === this.me()?.id) {
      // my own roles changed: get a token that contains them, then reload my profile
      this.auth
        .refresh()
        .pipe(switchMap(() => this.auth.me()))
        .subscribe({ error: () => {} });
    }
  }

  protected roleLabel(role: UserRole): string {
    return ROLES.find((r) => r.value === role)?.label ?? role;
  }
}
