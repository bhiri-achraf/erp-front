import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { StockAdjustDialogComponent } from '../stock-adjust-dialog/stock-adjust-dialog.component';
import { StockLevel, StocksApi } from '../stocks.api';

@Component({
  selector: 'app-stock-level-list',
  imports: [
    DecimalPipe,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    StockAdjustDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-level-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class StockLevelListComponent {
  private readonly api = inject(StocksApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin adjust
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = choose the product, a level = adjust that one
  protected readonly adjusting = signal<StockLevel | 'new' | null>(null);

  protected readonly table = new TableState<StockLevel>((query) => this.api.levels(query));

  // sortable: only the names listed in LEVEL_SORTABLE in StockService.java
  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'warehouseName', label: 'Warehouse', sortable: true, class: 'max-sm:hidden' },
    { key: 'quantityOnHand', label: 'On hand', sortable: true, class: 'max-md:hidden' },
    { key: 'quantityReserved', label: 'Reserved', class: 'max-md:hidden' },
    { key: 'available', label: 'Available' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  protected open(what: StockLevel | 'new'): void {
    this.notice.set(null);
    this.adjusting.set(what);
  }

  protected saved(level: StockLevel): void {
    this.notice.set(
      `${level.productName}: ${level.quantityOnHand} on hand in ${level.warehouseName}.`,
    );
    this.table.reload();
  }
}
