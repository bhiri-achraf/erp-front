import { DecimalPipe, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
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
import { DeliveriesApi } from '../deliveries.api';
import { SalesOrder, SalesOrderLine, SalesOrdersApi } from '../sales-orders.api';

interface OpenLine extends SalesOrderLine {
  remaining: number;
}

// /sales-orders/12/deliver = goods of the order 12 leave
@Component({
  selector: 'app-delivery-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delivery-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class DeliveryFormComponent implements OnInit {
  private readonly api = inject(DeliveriesApi);
  private readonly ordersApi = inject(SalesOrdersApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address: the order
  readonly id = input.required({ transform: numberAttribute });

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly form = this.fb.group({
    deliveryDate: [this.today, [Validators.required, notAfter(this.today)]],
    notes: ['', Validators.maxLength(2000)],
    // one quantity per open line, in the same order as openLines
    quantities: this.fb.array<FormControl<number | null>>([], somethingLeaves),
  });
  protected readonly quantities = this.form.controls.quantities;

  protected readonly order = signal<SalesOrder | null>(null);
  protected readonly openLines = signal<OpenLine[]>([]); // the lines that still have to leave
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.ordersApi.findOne(this.id()).subscribe({
      next: (order) => {
        if (order.status !== 'CONFIRMED' && order.status !== 'PARTIALLY_DELIVERED') {
          this.loadError.set(
            order.status === 'DELIVERED'
              ? `Everything in ${order.number} has already left.`
              : `${order.number} is not confirmed, so you can't deliver goods for it.`,
          );
          return;
        }
        const open = order.lines
          .map((line) => ({ ...line, remaining: round3(line.quantity - line.deliveredQty) }))
          .filter((line) => line.remaining > 0);
        // most of the time everything leaves: start with that
        for (const { remaining } of open) {
          this.quantities.push(
            new FormControl<number | null>(remaining, [
              Validators.min(0),
              Validators.max(remaining),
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
    const { deliveryDate, notes, quantities } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        salesOrderId: this.id(),
        deliveryDate,
        notes: notes.trim() || null,
        // empty or 0 = this product doesn't leave now
        lines: this.openLines()
          .map((line, i) => ({ orderLineId: line.id, quantity: quantities[i] ?? 0 }))
          .filter((line) => line.quantity > 0),
      })
      .subscribe({
        next: (delivery) =>
          this.router.navigate(['/deliveries', delivery.id], {
            state: { notice: `${delivery.number} is saved.` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }
}

// 0.3 - 0.1 is 0.19999999999999998 in JavaScript
function round3(value: number): number {
  return Number(value.toFixed(3));
}

// dates are 2026-12-22, so comparing the texts compares the days
function notAfter(day: string) {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value > day ? { future: true } : null;
}

function somethingLeaves(quantities: AbstractControl): ValidationErrors | null {
  return (quantities.value as (number | null)[]).some((quantity) => (quantity ?? 0) > 0)
    ? null
    : { nothing: true };
}
