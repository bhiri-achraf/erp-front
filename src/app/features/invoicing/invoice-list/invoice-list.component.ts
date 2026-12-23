import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import {
  Choice,
  ListFiltersComponent,
  textParam,
} from '../../../shared/table/list-filters.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { InvoiceStatusComponent } from '../invoice-status.component';
import {
  CustomerInvoiceSummary,
  CustomerInvoicesApi,
  InvoiceFilter,
  InvoiceFilters,
} from '../customer-invoices.api';

const FILTERS: (Choice & { value: InvoiceFilter })[] = [
  { value: 'OPEN', label: 'Open' },
  { value: 'LATE', label: 'Late' },
  { value: 'SETTLED', label: 'Settled' },
  { value: 'TO_REFUND', label: 'To refund' },
];

@Component({
  selector: 'app-invoice-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    ListFiltersComponent,
    CellDirective,
    InvoiceStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class InvoiceListComponent {
  private readonly api = inject(CustomerInvoicesApi);

  // ?search=client&filter=LATE in the address
  readonly search = input('', { transform: textParam });
  // someone can write anything in the address: we only keep what we know
  readonly filter = input('', {
    transform: (value: string | undefined) =>
      FILTERS.find((choice) => choice.value === value)?.value ?? '',
  });
  protected readonly filters = FILTERS;

  protected readonly table = new TableState<CustomerInvoiceSummary, InvoiceFilters>(
    (query) => this.api.findAll(query),
    () => ({ search: this.search(), filter: this.filter() }),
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
