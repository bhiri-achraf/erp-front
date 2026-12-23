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
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../../core/auth/api-error';
import { ACCOUNT_TYPES, Account, AccountType, AccountsApi } from '../accounts.api';

// One window for both: no account = create, an account = edit.
@Component({
  selector: 'app-account-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './account-dialog.component.html',
})
export class AccountDialogComponent implements OnInit {
  private readonly api = inject(AccountsApi);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly account = input.required<Account | null>();
  readonly saved = output<Account>();
  readonly closed = output<void>();

  // the same rules as AccountRequest in the backend
  protected readonly form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^[1-9][0-9]{2,9}$/)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    type: ['' as AccountType | '', Validators.required],
    active: [true],
  });
  protected readonly types = ACCOUNT_TYPES;
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const account = this.account();
    if (account) {
      this.form.patchValue(account);
      if (account.system) {
        // the application looks for this code: only the name can change
        this.form.controls.code.disable();
        this.form.controls.type.disable();
      }
    }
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

    // getRawValue and not value: value leaves out the disabled fields, and the backend needs them
    const { type, ...rest } = this.form.getRawValue();
    const request = { ...rest, type: type as AccountType }; // never '' here: it is required
    const account = this.account();
    const call = account ? this.api.update(account.id, request) : this.api.create(request);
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
