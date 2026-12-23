import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SalesStatus } from './sales-orders.api';

const LOOK: Record<SalesStatus, { label: string; color: string }> = {
  DRAFT: { label: 'Draft', color: 'badge-stone' },
  CONFIRMED: { label: 'Confirmed', color: 'badge-brand' },
  PARTIALLY_DELIVERED: { label: 'Partly delivered', color: 'badge-amber' },
  DELIVERED: { label: 'Delivered', color: 'badge-green' },
  CANCELLED: { label: 'Cancelled', color: 'badge-red' },
};

export const STATUS_CHOICES = Object.entries(LOOK).map(([value, { label }]) => ({
  value: value as SalesStatus,
  label,
}));

@Component({
  selector: 'app-sales-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="look().color">{{ look().label }}</span>`,
})
export class SalesStatusComponent {
  readonly status = input.required<SalesStatus>();
  protected readonly look = computed(() => LOOK[this.status()]);
}
