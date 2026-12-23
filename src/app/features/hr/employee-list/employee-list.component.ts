import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { EmployeeDialogComponent } from '../employee-dialog/employee-dialog.component';
import { Employee, EmployeesApi } from '../employees.api';
import { TerminateDialogComponent } from '../terminate-dialog/terminate-dialog.component';

@Component({
  selector: 'app-employee-list',
  imports: [
    DatePipe,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    EmployeeDialogComponent,
    TerminateDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class EmployeeListComponent {
  private readonly api = inject(EmployeesApi);
  private readonly auth = inject(AuthService);
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));

  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, an employee = edit
  protected readonly editing = signal<Employee | 'new' | null>(null);
  protected readonly terminating = signal<Employee | null>(null);

  protected readonly table = new TableState<Employee>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in EmployeeService.java
  protected readonly columns: TableColumn[] = [
    { key: 'employeeNumber', label: 'Number', sortable: true, class: 'max-sm:hidden' },
    { key: 'lastName', label: 'Name', sortable: true },
    { key: 'departmentName', label: 'Department', class: 'max-md:hidden' },
    { key: 'managerName', label: 'Manager', class: 'max-xl:hidden' },
    { key: 'hireDate', label: 'Hired', sortable: true, class: 'max-xl:hidden' },
    { key: 'status', label: 'Status', class: 'max-sm:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ];

  protected edit(what: Employee | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  protected terminate(employee: Employee): void {
    this.notice.set(null);
    this.terminating.set(employee);
  }

  protected done(message: string): void {
    this.notice.set(message);
    this.table.reload();
  }
}
