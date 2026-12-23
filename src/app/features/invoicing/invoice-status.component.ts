import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { InvoiceStatus } from './customer-invoices.api';

const LOOK: Record<InvoiceStatus, { label: string; color: string }> = {
  UNPAID: { label: 'Unpaid', color: 'badge-stone' },
  PARTIALLY_PAID: { label: 'Partly paid', color: 'badge-amber' },
  PAID: { label: 'Paid', color: 'badge-green' },
  CREDITED: { label: 'Credited', color: 'badge-brand' }, // a credit note took everything back
  TO_REFUND: { label: 'To refund', color: 'badge-amber' }, // we owe the customer
};

// a customer invoice or a supplier bill
interface Payable {
  status: InvoiceStatus;
  overdue: boolean;
  cancelledAt?: string | null; // only a bill can be cancelled
}

// late says more than unpaid or partly paid, and cancelled says more than all of them
@Component({
  selector: 'app-invoice-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="look().color">{{ look().label }}</span>`,
})
export class InvoiceStatusComponent {
  readonly invoice = input.required<Payable>();
  protected readonly look = computed(() => {
    const { status, overdue, cancelledAt } = this.invoice();
    if (cancelledAt) {
      return { label: 'Cancelled', color: 'badge-red' };
    }
    return overdue ? { label: 'Late', color: 'badge-red' } : LOOK[status];
  });
}
