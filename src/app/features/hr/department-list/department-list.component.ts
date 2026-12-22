import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { DepartmentDialogComponent } from '../department-dialog/department-dialog.component';
import { Department, DepartmentsApi } from '../departments.api';

@Component({
  selector: 'app-department-list',
  imports: [
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    DepartmentDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './department-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class DepartmentListComponent {
  private readonly api = inject(DepartmentsApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create and edit
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));

  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, a department = edit it
  protected readonly editing = signal<Department | 'new' | null>(null);

  protected readonly table = new TableState<Department>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in DepartmentService.java
  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'parentName', label: 'Inside', class: 'max-sm:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  protected open(what: Department | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  protected saved(department: Department): void {
    this.notice.set(`${department.name} is saved.`);
    this.table.reload();
  }
}
