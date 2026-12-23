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
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CustomerReturn, CustomerReturnsApi } from '../customer-returns.api';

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

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly customerReturn = signal<CustomerReturn | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;
  protected readonly needsCredit = computed(
    () => this.customerReturn()?.lines.some((line) => line.toCreditQty > 0) ?? false,
  );

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (customerReturn) => this.customerReturn.set(customerReturn),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
