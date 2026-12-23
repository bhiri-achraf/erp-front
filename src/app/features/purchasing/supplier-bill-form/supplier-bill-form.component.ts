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
import { orderTotals } from '../../../shared/order-totals';
import { LineToBill, PurchaseOrder, PurchaseOrdersApi, linesToBill } from '../purchase-orders.api';
import { SupplierBillsApi } from '../supplier-bills.api';

// the same as ROUNDING in SupplierBill.java
const ROUNDING = 0.01;

// /purchase-orders/12/bill = the supplier's paper for the order 12
@Component({
  selector: 'app-supplier-bill-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-bill-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SupplierBillFormComponent implements OnInit {
  private readonly api = inject(SupplierBillsApi);
  private readonly ordersApi = inject(PurchaseOrdersApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address: the order
  readonly id = input.required({ transform: numberAttribute });

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly form = this.fb.group(
    {
      supplierReference: [
        '',
        [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)],
      ],
      billDate: [this.today, [Validators.required, notAfter(this.today)]],
      dueDate: [''],
      total: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
      ]),
      notes: ['', Validators.maxLength(2000)],
      // one quantity per open line, in the same order as openLines
      quantities: this.fb.array<FormControl<number | null>>([], somethingBilled),
    },
    { validators: dueAfterBill },
  );
  protected readonly quantities = this.form.controls.quantities;
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  protected readonly order = signal<PurchaseOrder | null>(null);
  protected readonly openLines = signal<LineToBill[]>([]); // received, and not billed yet
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  // what these goods cost at the order prices. null = a quantity is wrong or missing
  protected readonly expected = computed(() => {
    const typed = this.value().quantities ?? [];
    if (this.quantities.invalid) {
      return null;
    }
    return orderTotals(
      this.openLines().map((line, i) => ({
        quantity: typed[i] ?? 0,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
      })),
    );
  });

  // only a warning while typing: the backend compares again
  protected readonly different = computed(() => {
    const total = this.value().total;
    const expected = this.expected();
    return (
      total != null &&
      expected !== null &&
      Number(Math.abs(total - expected.total).toFixed(3)) > ROUNDING
    );
  });

  ngOnInit(): void {
    this.ordersApi.findOne(this.id()).subscribe({
      next: (order) => {
        const open = linesToBill(order);
        if (open.length === 0) {
          this.loadError.set(
            order.lines.some((line) => line.receivedQty > 0)
              ? `Everything received for ${order.number} is already billed.`
              : `Nothing has arrived for ${order.number}, so there is nothing to pay yet.`,
          );
          return;
        }
        // most of the time the bill is for everything that arrived: start with that
        for (const { toBill } of open) {
          this.quantities.push(
            new FormControl<number | null>(toBill, [
              Validators.min(0),
              Validators.max(toBill),
              Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
            ]),
          );
        }
        this.openLines.set(open);
        this.order.set(order);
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
    const { supplierReference, billDate, dueDate, total, notes, quantities } =
      this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        purchaseOrderId: this.id(),
        supplierReference: supplierReference.trim(),
        billDate,
        dueDate: dueDate || null,
        total: total ?? 0, // never null here: the field is required
        notes: notes.trim() || null,
        // empty or 0 = this product is not on the paper
        lines: this.openLines()
          .map((line, i) => ({ orderLineId: line.id, quantity: quantities[i] ?? 0 }))
          .filter((line) => line.quantity > 0),
      })
      .subscribe({
        next: (bill) =>
          this.router.navigate(['/supplier-bills', bill.id], {
            state: { notice: `${bill.number} is saved.` },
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

function dueAfterBill(form: AbstractControl): ValidationErrors | null {
  const { billDate, dueDate } = form.value;
  return dueDate && billDate && dueDate < billDate ? { dueBeforeBill: true } : null;
}

function somethingBilled(quantities: AbstractControl): ValidationErrors | null {
  return (quantities.value as (number | null)[]).some((quantity) => (quantity ?? 0) > 0)
    ? null
    : { nothing: true };
}
