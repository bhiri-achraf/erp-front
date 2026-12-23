import { DatePipe, DecimalPipe, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { ACCOUNT_TYPES, AccountType } from '../accounts.api';
import { TrialBalance, TrialBalanceApi } from '../trial-balance.api';

@Component({
  selector: 'app-trial-balance',
  imports: [DatePipe, DecimalPipe, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trial-balance.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class TrialBalanceComponent {
  private readonly api = inject(TrialBalanceApi);

  protected readonly today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  protected readonly date = signal(this.today);

  protected readonly result = signal<TrialBalance | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  // always true, unless something wrote in the database without the backend
  protected readonly equal = computed(() => {
    const result = this.result();
    return result !== null && result.totalDebit === result.totalCredit;
  });

  constructor() {
    // Each new date asks again. The cleanup cancels the call before it, so a slow
    // old answer can't replace the new one.
    effect((onCleanup) => {
      const date = this.date();
      const call = untracked(() => this.load(date));
      onCleanup(() => call.unsubscribe());
    });
  }

  // the field is empty while someone types a date: wait for a full one
  protected changeDate(value: string): void {
    if (value) {
      this.date.set(value);
    }
  }

  protected typeLabel(type: AccountType): string {
    return ACCOUNT_TYPES.find((t) => t.value === type)?.label ?? type;
  }

  private load(date: string) {
    this.loading.set(true);
    this.error.set(null);
    return this.api.find(date).subscribe({
      next: (result) => {
        this.result.set(result);
        this.loading.set(false);
      },
      error: (err) => {
        this.result.set(null); // don't show the numbers of another day
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
