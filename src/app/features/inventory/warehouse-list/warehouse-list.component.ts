import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn, toPage } from '../../../shared/table/table.models';
import { WarehouseDialogComponent } from '../warehouse-dialog/warehouse-dialog.component';
import { Warehouse, WarehousesApi } from '../warehouses.api';

@Component({
  selector: 'app-warehouse-list',
  imports: [
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    WarehouseDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class WarehouseListComponent {
  private readonly api = inject(WarehousesApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create and edit
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, a warehouse = edit it
  protected readonly editing = signal<Warehouse | 'new' | null>(null);

  protected readonly table = new TableState<Warehouse>((query) =>
    this.api.findAll().pipe(map((warehouses) => toPage(warehouses, query))),
  );

  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'code', label: 'Code', class: 'max-sm:hidden' },
    { key: 'name', label: 'Name' },
    { key: 'address', label: 'Address', class: 'max-lg:hidden' },
    { key: 'city', label: 'City', class: 'max-md:hidden' },
    { key: 'active', label: 'Status' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  protected open(what: Warehouse | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  protected saved(warehouse: Warehouse): void {
    this.notice.set(`${warehouse.name} is saved.`);
    this.table.reload();
  }
}
