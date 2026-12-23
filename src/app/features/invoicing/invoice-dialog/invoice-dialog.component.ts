import { DecimalPipe } from '@angular/common';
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
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { SalesOrder, linesToInvoice } from '../../sales/sales-orders.api';
import { CustomerInvoicesApi } from '../customer-invoices.api';

// Shows what will be on the invoice, then creates it: it can't be changed after that.
@Component({
  selector: 'app-invoice-dialog',
  imports: [DecimalPipe, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-dialog.component.html',
})
export class InvoiceDialogComponent {
  private readonly api = inject(CustomerInvoicesApi);
  private readonly router = inject(Router);

  readonly order = input.required<SalesOrder>();
  readonly closed = output<void>();

  protected readonly lines = computed(() => linesToInvoice(this.order()));
  protected readonly notes = new FormControl('', {
    nonNullable: true,
    validators: Validators.maxLength(2000),
  });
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
    if (this.notes.invalid) {
      this.notes.markAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({ salesOrderId: this.order().id, notes: this.notes.value.trim() || null })
      .subscribe({
        next: (invoice) =>
          this.router.navigate(['/invoices', invoice.id], {
            state: { notice: `${invoice.number} is created.` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }
}
