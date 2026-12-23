import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { CustomerReturnSummary, CustomerReturnsApi } from '../customer-returns.api';

@Component({
  selector: 'app-return-list',
  imports: [DatePipe, RouterLink, PageHeaderComponent, DataTableComponent, CellDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './return-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class ReturnListComponent {
  private readonly api = inject(CustomerReturnsApi);

  protected readonly table = new TableState<CustomerReturnSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in CustomerReturnService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'deliveryNumber', label: 'Delivery', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'returnDate', label: 'Came back on', sortable: true, class: 'max-sm:hidden' },
    { key: 'reason', label: 'Reason', class: 'max-md:hidden' },
    { key: 'warehouseName', label: 'Warehouse', class: 'max-lg:hidden' },
  ];
}
