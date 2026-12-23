import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CustomerInvoiceSummary } from '../../invoicing/customer-invoices.api';
import { CustomerReturn, CustomerReturnsApi } from '../customer-returns.api';
import { SalesOrdersApi } from '../sales-orders.api';

// Read only: a return never changes. A wrong count is corrected with a stock adjustment.
@Component({
  selector: 'app-return-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './return-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class ReturnDetailComponent implements OnInit {
  private readonly api = inject(CustomerReturnsApi);
  private readonly ordersApi = inject(SalesOrdersApi);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly customerReturn = signal<CustomerReturn | null>(null);
  protected readonly error = signal<string | null>(null);
  // the invoices of the order that can still have a credit note
  protected readonly toCredit = signal<CustomerInvoiceSummary[]>([]);
  protected readonly invoicesFailed = signal(false);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (customerReturn) => {
        this.customerReturn.set(customerReturn);
        if (customerReturn.lines.some((line) => line.toCreditQty > 0)) {
          this.loadInvoices(customerReturn.salesOrderId);
        }
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  private loadInvoices(orderId: number): void {
    this.ordersApi.findDocuments(orderId).subscribe({
      next: ({ invoices }) =>
        this.toCredit.set(invoices.filter((invoice) => invoice.amountCredited < invoice.total)),
      error: () => this.invoicesFailed.set(true),
    });
  }
}
