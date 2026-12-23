import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn, toPage } from '../../../shared/table/table.models';
import { AccountDialogComponent } from '../account-dialog/account-dialog.component';
import { ACCOUNT_TYPES, Account, AccountType, AccountsApi } from '../accounts.api';

@Component({
  selector: 'app-account-list',
  imports: [
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    AccountDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './account-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class AccountListComponent {
  private readonly api = inject(AccountsApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create and edit
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, an account = edit it
  protected readonly editing = signal<Account | 'new' | null>(null);

  protected readonly table = new TableState<Account>((query) =>
    this.api.findAll().pipe(map((accounts) => toPage(accounts, query))),
  );

  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type', class: 'max-md:hidden' },
    { key: 'active', label: 'Status', class: 'max-sm:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  constructor() {
    this.table.setSize(50); // a chart of accounts is read as one list
  }

  protected typeLabel(type: AccountType): string {
    return ACCOUNT_TYPES.find((t) => t.value === type)?.label ?? type;
  }

  protected open(what: Account | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  protected saved(account: Account): void {
    this.notice.set(`${account.code} ${account.name} is saved.`);
    this.table.reload();
  }
}
