import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { InvoiceStatusComponent } from '../invoice-status.component';
import { CustomerInvoiceSummary, CustomerInvoicesApi } from '../customer-invoices.api';

@Component({
  selector: 'app-invoice-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
    InvoiceStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class InvoiceListComponent {
  private readonly api = inject(CustomerInvoicesApi);

  protected readonly table = new TableState<CustomerInvoiceSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in CustomerInvoiceService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'orderNumber', label: 'Order', sortable: true, class: 'max-md:hidden' },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'issueDate', label: 'Date', sortable: true, class: 'max-md:hidden' },
    { key: 'dueDate', label: 'Due', sortable: true, class: 'max-sm:hidden' },
    { key: 'total', label: 'Total', sortable: true },
    { key: 'status', label: 'Status', class: 'max-sm:hidden' },
  ];
}
