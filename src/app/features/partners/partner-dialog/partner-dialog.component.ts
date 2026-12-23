import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { errorMessage } from '../../../core/auth/api-error';
import { Partner, PartnerRequest, PartnersApi } from '../partners.api';

// A rule about two fields together goes on the whole form,
// like @AssertTrue on PartnerRequest in the backend
function customerOrSupplier(form: AbstractControl): ValidationErrors | null {
  return form.value.customer || form.value.supplier ? null : { noRole: true };
}

// One window for both: no partner = create, a partner = edit.
@Component({
  selector: 'app-partner-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './partner-dialog.component.html',
})
export class PartnerDialogComponent implements OnInit {
  private readonly api = inject(PartnersApi);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly partner = input.required<Partner | null>();
  readonly saved = output<Partner>();
  readonly closed = output<void>();

  // the same rules as PartnerRequest in the backend
  protected readonly form = this.fb.group(
    {
      code: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
      customer: [false],
      supplier: [false],
      taxId: ['', Validators.maxLength(50)],
      email: ['', [Validators.email, Validators.maxLength(255)]],
      phone: ['', Validators.maxLength(30)],
      address: ['', Validators.maxLength(255)],
      city: ['', Validators.maxLength(100)],
      country: ['', Validators.maxLength(100)],
      paymentTermsDays: new FormControl<number | null>(30, [
        Validators.required,
        Validators.pattern(/^\d{1,9}$/),
      ]),
      creditLimit: new FormControl<number | null>(
        null,
        Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
      ),
      notes: [''],
    },
    { validators: customerOrSupplier },
  );
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const partner = this.partner();
    if (partner) {
      this.form.patchValue({
        ...partner,
        taxId: partner.taxId ?? '',
        email: partner.email ?? '',
        phone: partner.phone ?? '',
        address: partner.address ?? '',
        city: partner.city ?? '',
        country: partner.country ?? '',
        notes: partner.notes ?? '',
      });
    }
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected noRole(): boolean {
    const { customer, supplier } = this.form.controls;
    return this.form.hasError('noRole') && (customer.touched || supplier.touched);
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

    // an empty text is sent as "", and the backend saves it as NULL (textOrNull)
    const value = this.form.getRawValue();
    const request: PartnerRequest = {
      ...value,
      email: value.email.trim(),
      paymentTermsDays: value.paymentTermsDays!, // "!": Validators.required checked it above
    };
    const partner = this.partner();
    const call = partner ? this.api.update(partner.id, request) : this.api.create(request);
    call.subscribe({
      next: (result) => {
        this.saved.emit(result);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
