import { DecimalPipe, formatDate } from '@angular/common';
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
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CustomerInvoice, CustomerInvoicesApi } from '../customer-invoices.api';
import { METHOD_LABELS, PaymentMethod } from '../customer-payments.api';
import { CustomerRefundsApi } from '../customer-refunds.api';

// /invoices/12/refund = give back the money we owe on the invoice 12
@Component({
  selector: 'app-refund-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class RefundFormComponent implements OnInit {
  private readonly api = inject(CustomerRefundsApi);
  private readonly invoicesApi = inject(CustomerInvoicesApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address: the invoice
  readonly id = input.required({ transform: numberAttribute });

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly methods = Object.entries(METHOD_LABELS) as [PaymentMethod, string][];
  protected readonly form = this.fb.group({
    amount: new FormControl<number | null>(null),
    refundDate: [this.today, [Validators.required, notAfter(this.today)]],
    method: new FormControl<PaymentMethod | null>(null, Validators.required),
    reference: ['', Validators.maxLength(100)],
    notes: ['', Validators.maxLength(2000)],
  });

  protected readonly invoice = signal<CustomerInvoice | null>(null);
  protected readonly toRefund = computed(() => Math.max(0, -(this.invoice()?.remaining ?? 0)));
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.invoicesApi.findOne(this.id()).subscribe({
      next: (invoice) => {
        if (invoice.remaining >= 0) {
          this.loadError.set(
            `You owe nothing on ${invoice.number}. If the customer returns something, write a credit note first.`,
          );
          return;
        }
        this.invoice.set(invoice);
        const amount = this.form.controls.amount;
        amount.setValidators([
          Validators.required,
          Validators.min(0.001),
          Validators.max(this.toRefund()),
          Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
        ]);
        amount.setValue(this.toRefund()); // most of the time, we give everything back
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  protected invalid(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { amount, refundDate, method, reference, notes } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        invoiceId: this.id(),
        refundDate,
        method: method!,
        reference: reference.trim() || null,
        amount: amount!,
        notes: notes.trim() || null,
      })
      .subscribe({
        next: (refund) =>
          this.router.navigate(['/refunds', refund.id], {
            state: { notice: `${refund.number} is saved.` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }
}

// dates are 2026-12-23, so comparing the texts compares the days
function notAfter(day: string) {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value > day ? { future: true } : null;
}
