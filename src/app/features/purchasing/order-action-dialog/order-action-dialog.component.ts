import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { errorMessage } from '../../../core/auth/api-error';
import { PurchaseOrder, PurchaseOrdersApi } from '../purchase-orders.api';

export type OrderAction = 'confirm' | 'cancel';

// "Are you sure?" before confirming or cancelling: neither can be undone.
@Component({
  selector: 'app-order-action-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-action-dialog.component.html',
})
export class OrderActionDialogComponent {
  private readonly api = inject(PurchaseOrdersApi);

  readonly order = input.required<PurchaseOrder>();
  readonly action = input.required<OrderAction>();
  readonly saved = output<PurchaseOrder>();
  readonly closed = output<void>();

  protected readonly text = computed(() =>
    this.action() === 'confirm'
      ? {
          title: `Confirm ${this.order().number}?`,
          body: "You can't edit it after that. No email is sent: tell the supplier yourself.",
          button: 'Confirm order',
          color: 'btn-dark',
        }
      : {
          title: `Cancel ${this.order().number}?`,
          body: "It stays in the list as cancelled. You can't undo this.",
          button: 'Cancel order',
          color: 'btn-danger',
        },
  );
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
    const { id } = this.order();
    const call = this.action() === 'confirm' ? this.api.confirm(id) : this.api.cancel(id);
    call.subscribe({
      next: (order) => {
        this.saved.emit(order);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
