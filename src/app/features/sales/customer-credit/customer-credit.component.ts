import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CustomerCredit } from '../customer-credit.api';

// on a draft: how much the customer can still buy, and if this order fits
@Component({
  selector: 'app-customer-credit',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './customer-credit.component.html',
  host: { class: 'flex flex-col gap-6 empty:hidden' },
})
export class CustomerCreditComponent {
  readonly credit = input.required<CustomerCredit>();
  readonly orderTotal = input.required<number>();

  // the same rule as CustomerCreditService.java: only to warn, the backend checks again
  protected readonly tooMuch = computed(() => {
    const { available } = this.credit();
    return available !== null && this.orderTotal() > available;
  });
}
