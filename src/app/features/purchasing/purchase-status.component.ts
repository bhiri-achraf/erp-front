import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PurchaseStatus } from './purchase-orders.api';

const LOOK: Record<PurchaseStatus, { label: string; color: string }> = {
  DRAFT: { label: 'Draft', color: 'badge-stone' },
  CONFIRMED: { label: 'Confirmed', color: 'badge-brand' },
  PARTIALLY_RECEIVED: { label: 'Partly received', color: 'badge-amber' },
  RECEIVED: { label: 'Received', color: 'badge-green' },
  CANCELLED: { label: 'Cancelled', color: 'badge-red' },
};

@Component({
  selector: 'app-purchase-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="look().color">{{ look().label }}</span>`,
})
export class PurchaseStatusComponent {
  readonly status = input.required<PurchaseStatus>();
  protected readonly look = computed(() => LOOK[this.status()]);
}
