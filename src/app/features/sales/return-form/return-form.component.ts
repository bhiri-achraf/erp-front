import { DatePipe, DecimalPipe, formatDate } from '@angular/common';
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
import { CustomerReturnsApi } from '../customer-returns.api';
import { DeliveriesApi, Delivery, DeliveryLine } from '../deliveries.api';

interface OpenLine extends DeliveryLine {
  remaining: number; // still with the customer
}

// /deliveries/12/return = goods of the delivery 12 come back
@Component({
  selector: 'app-return-form',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './return-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class ReturnFormComponent implements OnInit {
  private readonly api = inject(CustomerReturnsApi);
  private readonly deliveriesApi = inject(DeliveriesApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address: the delivery
  readonly id = input.required({ transform: numberAttribute });

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly form = this.fb.group({
    returnDate: [this.today, [Validators.required, notAfter(this.today)]],
    reason: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    // one quantity per open line, in the same order as openLines
    quantities: this.fb.array<FormControl<number | null>>([], somethingComesBack),
  });
  protected readonly quantities = this.form.controls.quantities;

  protected readonly delivery = signal<Delivery | null>(null);
  protected readonly openLines = signal<OpenLine[]>([]); // the lines that can still come back
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.deliveriesApi.findOne(this.id()).subscribe({
      next: (delivery) => {
        const open = delivery.lines
          .map((line) => ({ ...line, remaining: round3(line.quantity - line.returnedQty) }))
          .filter((line) => line.remaining > 0);
        if (open.length === 0) {
          this.loadError.set(`Everything in ${delivery.number} has already come back.`);
          return;
        }
        this.form.controls.returnDate.addValidators(notBefore(delivery.deliveryDate));
        for (const { remaining } of open) {
          this.quantities.push(
            new FormControl<number | null>(0, [
              Validators.min(0),
              Validators.max(remaining),
              Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
            ]),
          );
        }
        this.openLines.set(open);
        this.delivery.set(delivery);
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
    const { returnDate, reason, quantities } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        deliveryId: this.id(),
        returnDate,
        reason: reason.trim(),
        // empty or 0 = the customer keeps it
        lines: this.openLines()
          .map((line, i) => ({ deliveryLineId: line.id, quantity: quantities[i] ?? 0 }))
          .filter((line) => line.quantity > 0),
      })
      .subscribe({
        next: (saved) =>
          this.router.navigate(['/returns', saved.id], {
            state: { notice: `${saved.number} is saved. The goods are back in the stock.` },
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

function notBefore(day: string) {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value < day ? { tooEarly: true } : null;
}

function somethingComesBack(quantities: AbstractControl): ValidationErrors | null {
  return (quantities.value as (number | null)[]).some((quantity) => (quantity ?? 0) > 0)
    ? null
    : { nothing: true };
}
