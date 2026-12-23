import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { errorMessage } from '../../../core/auth/api-error';
import { CatalogApi, TaxRate } from '../catalog.api';

// Create only: a rate never changes. A new VAT is a new tax.
@Component({
  selector: 'app-tax-rate-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tax-rate-dialog.component.html',
})
export class TaxRateDialogComponent {
  private readonly api = inject(CatalogApi);

  readonly saved = output<TaxRate>();
  readonly closed = output<void>();

  // the same rules as CreateTaxRate in the backend
  protected readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    rate: new FormControl<number | null>(null, [
      Validators.required,
      Validators.pattern(/^\d{1,2}(\.\d{1,2})?$/),
    ]),
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    const value = this.form.getRawValue();
    // "!": Validators.required checked it above
    this.api.createTaxRate({ ...value, rate: value.rate! }).subscribe({
      next: (tax) => {
        this.saved.emit(tax);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
