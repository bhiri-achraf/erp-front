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
import { CustomerRefund, CustomerRefundsApi } from '../customer-refunds.api';

// "Are you sure?" before cancelling: it can't be undone.
@Component({
  selector: 'app-refund-cancel-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-cancel-dialog.component.html',
})
export class RefundCancelDialogComponent {
  private readonly api = inject(CustomerRefundsApi);

  readonly refund = input.required<CustomerRefund>();
  readonly cancelled = output<CustomerRefund>();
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
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.cancel(this.refund().id).subscribe({
      next: (refund) => {
        this.cancelled.emit(refund);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
