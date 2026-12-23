import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CustomerInvoiceSummary, InvoiceStatus } from './customer-invoices.api';

const LOOK: Record<InvoiceStatus, { label: string; color: string }> = {
  UNPAID: { label: 'Unpaid', color: 'badge-stone' },
  PARTIALLY_PAID: { label: 'Partly paid', color: 'badge-amber' },
  PAID: { label: 'Paid', color: 'badge-green' },
};

// late says more than unpaid or partly paid
@Component({
  selector: 'app-invoice-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="look().color">{{ look().label }}</span>`,
})
export class InvoiceStatusComponent {
  readonly invoice = input.required<CustomerInvoiceSummary>();
  protected readonly look = computed(() =>
    this.invoice().overdue ? { label: 'Late', color: 'badge-red' } : LOOK[this.invoice().status],
  );
}
