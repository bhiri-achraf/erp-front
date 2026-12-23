import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { CustomerRefundSummary, CustomerRefundsApi } from '../customer-refunds.api';
import { METHOD_LABELS } from '../customer-payments.api';

@Component({
  selector: 'app-refund-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class RefundListComponent {
  private readonly api = inject(CustomerRefundsApi);

  protected readonly methods = METHOD_LABELS;
  protected readonly table = new TableState<CustomerRefundSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in CustomerRefundService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'invoiceNumber', label: 'Invoice', sortable: true, class: 'max-md:hidden' },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'refundDate', label: 'Date', sortable: true, class: 'max-sm:hidden' },
    { key: 'method', label: 'Method', sortable: true, class: 'max-md:hidden' },
    { key: 'amount', label: 'Amount', sortable: true },
  ];
}
