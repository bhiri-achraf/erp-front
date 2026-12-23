import { DatePipe, DecimalPipe, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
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
import { Subscription } from 'rxjs';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { allPages } from '../../../shared/table/all-pages';
import { METHOD_LABELS, PaymentMethod } from '../../invoicing/customer-payments.api';
import { InvoiceStatusComponent } from '../../invoicing/invoice-status.component';
import { Partner, PartnersApi } from '../../partners/partners.api';
import { SupplierBillSummary, SupplierBillsApi } from '../supplier-bills.api';
import { SupplierPaymentsApi } from '../supplier-payments.api';

// /supplier-payments/new, or /supplier-payments/new?supplierId=3&billId=12 from a bill
@Component({
  selector: 'app-supplier-payment-form',
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    InvoiceStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-payment-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SupplierPaymentFormComponent implements OnInit {
  private readonly api = inject(SupplierPaymentsApi);
  private readonly billsApi = inject(SupplierBillsApi);
  private readonly partnersApi = inject(PartnersApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // from the address, after the ?
  readonly supplierId = input<string>();
  readonly billId = input<string>();

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly methods = Object.entries(METHOD_LABELS) as [PaymentMethod, string][];
  protected readonly form = this.fb.group({
    supplierId: new FormControl<number | null>(null, Validators.required),
    paymentDate: [this.today, [Validators.required, notAfter(this.today)]],
    method: new FormControl<PaymentMethod | null>(null, Validators.required),
    reference: ['', Validators.maxLength(100)],
    notes: ['', Validators.maxLength(2000)],
    // one amount per open bill, in the same order as bills
    amounts: this.fb.array<FormControl<number | null>>([], somethingPaid),
  });
  protected readonly amounts = this.form.controls.amounts;

  protected readonly suppliers = signal<Partner[]>([]);
  protected readonly bills = signal<SupplierBillSummary[] | null>(null); // null = not loaded
  protected readonly ready = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly changes = toSignal(this.form.valueChanges);
  protected readonly total = computed(() => {
    this.changes();
    return this.amounts.getRawValue().reduce<number>((sum, amount) => sum + (amount ?? 0), 0);
  });

  private loading?: Subscription;

  ngOnInit(): void {
    allPages((query) => this.partnersApi.findAll(query), 'name,asc').subscribe({
      next: (partners) => {
        const wanted = Number(this.supplierId());
        // we can still owe money to a closed supplier
        this.suppliers.set(partners.filter((p) => p.supplier || p.id === wanted));
        if (this.suppliers().some((p) => p.id === wanted)) {
          this.form.controls.supplierId.setValue(wanted);
          this.supplierChosen(Number(this.billId()));
        }
        this.ready.set(true);
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  // payInFull: the bill the user comes from
  protected supplierChosen(payInFull?: number): void {
    this.loading?.unsubscribe(); // the answer for the supplier before this one
    this.bills.set(null);
    this.error.set(null);
    this.amounts.clear();
    this.amounts.markAsUntouched();
    this.loading = this.billsApi.findOpen(this.form.controls.supplierId.value!).subscribe({
      next: (bills) => {
        for (const { id, remaining } of bills) {
          this.amounts.push(
            new FormControl<number | null>(id === payInFull ? remaining : null, [
              Validators.min(0),
              Validators.max(remaining),
              Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
            ]),
          );
        }
        this.bills.set(bills);
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  protected payAll(index: number, bill: SupplierBillSummary): void {
    this.amounts.at(index).setValue(bill.remaining);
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
    const { supplierId, paymentDate, method, reference, notes, amounts } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        supplierId: supplierId!,
        paymentDate,
        method: method!,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
        // empty or 0 = this payment is not for that bill
        lines: this.bills()!
          .map((bill, i) => ({ billId: bill.id, amount: amounts[i] ?? 0 }))
          .filter((line) => line.amount > 0),
      })
      .subscribe({
        next: (payment) =>
          this.router.navigate(['/supplier-payments', payment.id], {
            state: { notice: `${payment.number} is saved.` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }
}

// dates are 2026-12-22, so comparing the texts compares the days
function notAfter(day: string) {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value > day ? { future: true } : null;
}

function somethingPaid(amounts: AbstractControl): ValidationErrors | null {
  return (amounts.value as (number | null)[]).some((amount) => (amount ?? 0) > 0)
    ? null
    : { nothing: true };
}
