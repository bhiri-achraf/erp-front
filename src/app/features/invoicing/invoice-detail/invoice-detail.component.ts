import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CustomerInvoice, CustomerInvoicesApi } from '../customer-invoices.api';
import { InvoiceStatusComponent } from '../invoice-status.component';

// Read only: the customer already has this paper.
@Component({
  selector: 'app-invoice-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent, InvoiceStatusComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class InvoiceDetailComponent implements OnInit {
  private readonly api = inject(CustomerInvoicesApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly invoice = signal<CustomerInvoice | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;
  private readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly canPay = computed(
    () => this.isAdmin() && (this.invoice()?.remaining ?? 0) > 0,
  );
  protected readonly canRefund = computed(
    () => this.isAdmin() && (this.invoice()?.remaining ?? 0) < 0,
  );
  // even when it is paid: then we owe the customer
  protected readonly canCredit = computed(() => {
    const invoice = this.invoice();
    return this.isAdmin() && invoice !== null && invoice.amountCredited < invoice.total;
  });

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (invoice) => this.invoice.set(invoice),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
