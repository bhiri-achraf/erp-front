import { DecimalPipe, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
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
import { IconComponent } from '../../../shared/icon/icon.component';
import { Account, AccountsApi } from '../accounts.api';
import { JournalEntriesApi } from '../journal-entries.api';

@Component({
  selector: 'app-journal-entry-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journal-entry-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class JournalEntryFormComponent implements OnInit {
  private readonly api = inject(JournalEntriesApi);
  private readonly accountsApi = inject(AccountsApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // the same limits as JournalEntryRequest in the backend
  protected readonly minLines = 2;
  protected readonly maxLines = 100;
  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');

  protected readonly form = this.fb.group({
    entryDate: [this.today, [Validators.required, notAfter(this.today)]],
    description: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    lines: this.fb.array([this.newLine(), this.newLine()]),
  });
  protected readonly lines = this.form.controls.lines;

  protected readonly accounts = signal<Account[]>([]);
  protected readonly ready = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly changes = toSignal(this.form.valueChanges);
  // Counted in thousandths, so in whole numbers: in JavaScript 0.1 + 0.2 is not exactly 0.3,
  // and here the two sides must be exactly equal.
  protected readonly totals = computed(() => {
    this.changes();
    let debit = 0;
    let credit = 0;
    for (const line of this.lines.getRawValue()) {
      debit += Math.round((line.debit ?? 0) * 1000);
      credit += Math.round((line.credit ?? 0) * 1000);
    }
    return {
      debit: debit / 1000,
      credit: credit / 1000,
      missing: Math.abs(debit - credit) / 1000,
      // the side that needs more money
      side: debit < credit ? 'debit' : 'credit',
      balanced: debit === credit && debit > 0,
    };
  });

  ngOnInit(): void {
    this.accountsApi.findAll().subscribe({
      next: (accounts) => {
        this.accounts.set(accounts.filter((account) => account.active));
        this.ready.set(true);
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  protected addLine(): void {
    this.lines.push(this.newLine());
  }

  protected removeLine(index: number): void {
    this.lines.removeAt(index);
  }

  // a line has one side only: writing in one empties the other
  protected typed(index: number, side: 'debit' | 'credit'): void {
    const { debit, credit } = this.lines.at(index).controls;
    const [written, other] = side === 'debit' ? [debit, credit] : [credit, debit];
    if (written.value !== null && other.value !== null) {
      other.setValue(null);
    }
  }

  protected invalid(name: 'entryDate' | 'description'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected lineInvalid(index: number, name: 'accountId' | 'debit' | 'credit'): boolean {
    const control = this.lines.at(index).controls[name];
    return control.invalid && control.touched;
  }

  // only after a click on Save: while the user is still on the line it would be annoying
  protected noAmount(index: number): boolean {
    return this.submitted() && this.lines.at(index).hasError('noAmount');
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.totals().balanced) {
      return; // the totals already say what is missing
    }
    this.saving.set(true);
    const { entryDate, description, lines } = this.form.getRawValue();
    this.api
      .create({
        entryDate,
        description: description.trim(),
        // the form is valid, so every line has an account
        lines: lines.map((line) => ({ ...line, accountId: line.accountId! })),
      })
      .subscribe({
        next: (entry) =>
          this.router.navigate(['/journal-entries', entry.id], {
            state: { notice: `${entry.number} is saved.` },
          }),
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }

  private newLine() {
    // numeric(15,3): 12 digits before the point, 3 after
    const amount = [Validators.min(0.001), Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/)];
    return this.fb.group(
      {
        accountId: new FormControl<number | null>(null, Validators.required),
        debit: new FormControl<number | null>(null, amount),
        credit: new FormControl<number | null>(null, amount),
      },
      { validators: oneAmount },
    );
  }
}

function oneAmount(line: AbstractControl): ValidationErrors | null {
  const { debit, credit } = line.value;
  return debit === null && credit === null ? { noAmount: true } : null;
}

// dates are 2026-12-23, so comparing the texts compares the days
function notAfter(day: string) {
  return (control: AbstractControl<string>): ValidationErrors | null =>
    control.value > day ? { future: true } : null;
}
