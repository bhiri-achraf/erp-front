import { DecimalPipe, formatNumber } from '@angular/common';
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
import { toSignal } from '@angular/core/rxjs-interop';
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
import { creditTotals } from '../../../shared/order-totals';
import { CreditNotesApi } from '../credit-notes.api';
import {
  CustomerInvoice,
  CustomerInvoiceLine,
  CustomerInvoicesApi,
} from '../customer-invoices.api';

interface LineToCredit extends CustomerInvoiceLine {
  toCredit: number; // on the invoice, and not credited yet
}

// /invoices/12/credit = take back all or a part of the invoice 12
@Component({
  selector: 'app-credit-note-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './credit-note-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class CreditNoteFormComponent implements OnInit {
  private readonly api = inject(CreditNotesApi);
  private readonly invoicesApi = inject(CustomerInvoicesApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address: the invoice
  readonly id = input.required({ transform: numberAttribute });

  protected readonly form = this.fb.group({
    reason: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    // one quantity per open line, in the same order as openLines
    quantities: this.fb.array<FormControl<number | null>>([], somethingCredited),
  });
  protected readonly quantities = this.form.controls.quantities;
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  protected readonly invoice = signal<CustomerInvoice | null>(null);
  protected readonly openLines = signal<LineToCredit[]>([]);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  // only a preview: the backend calculates again. null = a quantity is wrong
  protected readonly totals = computed(() => {
    const typed = this.value().quantities ?? [];
    if (this.openLines().some((line, i) => !isQuantity(typed[i], line.toCredit))) {
      return null;
    }
    return creditTotals(this.openLines().map((line, i) => ({ ...line, quantity: typed[i] ?? 0 })));
  });

  // What we will owe the customer, because they already paid. 0 = nothing
  protected readonly toGiveBack = computed(() => {
    const total = this.totals()?.total ?? 0;
    const remaining = this.invoice()?.remaining ?? 0;
    return total > 0 ? Math.max(0, Number((total - remaining).toFixed(3))) : 0;
  });

  ngOnInit(): void {
    this.invoicesApi.findOne(this.id()).subscribe({
      next: (invoice) => {
        if (invoice.amountCredited === invoice.total) {
          this.loadError.set(`${invoice.number} has nothing left to credit.`);
          return;
        }
        const open = invoice.lines
          // toFixed: 1 - 0.9 is 0.09999999999999998 in JavaScript
          .map((line) => ({
            ...line,
            toCredit: Number((line.quantity - line.creditedQty).toFixed(3)),
          }))
          .filter((line) => line.toCredit > 0);
        for (const { toCredit } of open) {
          this.quantities.push(
            new FormControl<number | null>(0, [
              Validators.min(0),
              Validators.max(toCredit),
              Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
            ]),
          );
        }
        this.openLines.set(open);
        this.invoice.set(invoice);
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  protected invalid(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  protected creditAll(): void {
    this.quantities.setValue(this.openLines().map((line) => line.toCredit));
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { reason, quantities } = this.form.getRawValue();
    const toGiveBack = this.toGiveBack();
    const reminder = toGiveBack
      ? ` You now owe the customer ${formatNumber(toGiveBack, 'en-US', '1.3-3')}: open the invoice to record the refund.`
      : '';
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        invoiceId: this.id(),
        reason: reason.trim(),
        // empty or 0 = this line stays as it is
        lines: this.openLines()
          .map((line, i) => ({ invoiceLineId: line.id, quantity: quantities[i] ?? 0 }))
          .filter((line) => line.quantity > 0),
      })
      .subscribe({
        next: (note) =>
          this.router.navigate(['/credit-notes', note.id], {
            state: { notice: `${note.number} is saved.${reminder}` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }
}

function isQuantity(value: number | null | undefined, max: number): boolean {
  const quantity = value ?? 0;
  return quantity >= 0 && quantity <= max && Number(quantity.toFixed(3)) === quantity;
}

function somethingCredited(quantities: AbstractControl): ValidationErrors | null {
  return (quantities.value as (number | null)[]).some((quantity) => (quantity ?? 0) > 0)
    ? null
    : { nothing: true };
}
