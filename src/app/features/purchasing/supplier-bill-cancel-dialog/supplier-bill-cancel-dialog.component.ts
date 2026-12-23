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
import { SupplierBill, SupplierBillsApi } from '../supplier-bills.api';

// "Are you sure?" before cancelling: it can't be undone.
@Component({
  selector: 'app-supplier-bill-cancel-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-bill-cancel-dialog.component.html',
})
export class SupplierBillCancelDialogComponent {
  private readonly api = inject(SupplierBillsApi);

  readonly bill = input.required<SupplierBill>();
  readonly cancelled = output<SupplierBill>();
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
    this.api.cancel(this.bill().id).subscribe({
      next: (bill) => {
        this.cancelled.emit(bill);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
