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
import { CustomerInvoice, CustomerInvoicesApi } from '../customer-invoices.api';

// Read only: the customer already has this paper.
@Component({
  selector: 'app-invoice-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class InvoiceDetailComponent implements OnInit {
  private readonly api = inject(CustomerInvoicesApi);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly invoice = signal<CustomerInvoice | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (invoice) => this.invoice.set(invoice),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
