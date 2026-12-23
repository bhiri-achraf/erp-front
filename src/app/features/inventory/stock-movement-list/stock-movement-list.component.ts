import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { StockMovement, StockType, StocksApi } from '../stocks.api';

// Only a list: a movement is never edited or deleted.
@Component({
  selector: 'app-stock-movement-list',
  imports: [DatePipe, DecimalPipe, PageHeaderComponent, DataTableComponent, CellDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-movement-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class StockMovementListComponent {
  private readonly api = inject(StocksApi);

  // the newest first, until the user clicks a column title
  protected readonly table = new TableState<StockMovement>((query) => this.api.movements(query));

  // sortable: only the names listed in MOVEMENT_SORTABLE in StockService.java
  protected readonly columns: TableColumn[] = [
    { key: 'createdAt', label: 'Date', sortable: true },
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'quantity', label: 'Quantity' },
    { key: 'type', label: 'Type', class: 'max-md:hidden' },
    { key: 'warehouseName', label: 'Warehouse', class: 'max-md:hidden' },
    { key: 'createdBy', label: 'By', class: 'max-lg:hidden' },
  ];

  protected readonly types: Record<StockType, { label: string; badge: string }> = {
    RECEIPT: { label: 'Receipt', badge: 'badge-green' },
    DELIVERY: { label: 'Delivery', badge: 'badge-brand' },
    RETURN: { label: 'Return', badge: 'badge-amber' },
    ADJUSTMENT: { label: 'Adjustment', badge: 'badge-stone' },
  };
}
