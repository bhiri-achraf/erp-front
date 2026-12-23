import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { GoodsReceiptSummary, GoodsReceiptsApi } from '../goods-receipts.api';

@Component({
  selector: 'app-goods-receipt-list',
  imports: [DatePipe, RouterLink, PageHeaderComponent, DataTableComponent, CellDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './goods-receipt-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class GoodsReceiptListComponent {
  private readonly api = inject(GoodsReceiptsApi);

  protected readonly table = new TableState<GoodsReceiptSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in GoodsReceiptService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'orderNumber', label: 'Order', sortable: true },
    { key: 'supplierName', label: 'Supplier', sortable: true, class: 'max-sm:hidden' },
    { key: 'receiptDate', label: 'Received on', sortable: true, class: 'max-sm:hidden' },
    { key: 'warehouseName', label: 'Warehouse', class: 'max-md:hidden' },
    { key: 'createdBy', label: 'By', class: 'max-lg:hidden' },
  ];
}
