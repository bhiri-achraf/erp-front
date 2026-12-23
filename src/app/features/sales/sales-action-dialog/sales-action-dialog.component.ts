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
import { SalesOrder, SalesOrdersApi } from '../sales-orders.api';

export type SalesAction = 'confirm' | 'cancel';

// "Are you sure?" before confirming or cancelling: neither can be undone.
@Component({
  selector: 'app-sales-action-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales-action-dialog.component.html',
})
export class SalesActionDialogComponent {
  private readonly api = inject(SalesOrdersApi);

  readonly order = input.required<SalesOrder>();
  readonly action = input.required<SalesAction>();
  readonly saved = output<SalesOrder>();
  readonly closed = output<void>();

  protected readonly text = computed(() =>
    this.action() === 'confirm'
      ? {
          title: `Confirm ${this.order().number}?`,
          body: "The goods are reserved in the warehouse for this customer. You can't edit the order after that.",
          button: 'Confirm order',
          color: 'btn-dark',
        }
      : {
          title: `Cancel ${this.order().number}?`,
          body:
            this.order().status === 'CONFIRMED'
              ? "The reserved goods become available again. You can't undo this."
              : "It stays in the list as cancelled. You can't undo this.",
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
