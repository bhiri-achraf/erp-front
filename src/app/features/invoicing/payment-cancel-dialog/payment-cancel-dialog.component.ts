import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { errorMessage } from '../../../core/auth/api-error';
import { CustomerPayment, CustomerPaymentsApi } from '../customer-payments.api';

// "Are you sure?" before cancelling: it can't be undone.
@Component({
  selector: 'app-payment-cancel-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payment-cancel-dialog.component.html',
})
export class PaymentCancelDialogComponent {
  private readonly api = inject(CustomerPaymentsApi);

  readonly payment = input.required<CustomerPayment>();
  readonly cancelled = output<CustomerPayment>();
  readonly closed = output<void>();

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.cancel(this.payment().id).subscribe({
      next: (payment) => {
        this.cancelled.emit(payment);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
