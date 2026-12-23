import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { JOURNAL_SOURCES, JournalEntriesApi, JournalEntry } from '../journal-entries.api';
import { JournalEntryReverseDialogComponent } from '../journal-entry-reverse-dialog/journal-entry-reverse-dialog.component';

@Component({
  selector: 'app-journal-entry-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    JournalEntryReverseDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journal-entry-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class JournalEntryDetailComponent {
  private readonly api = inject(JournalEntriesApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly entry = signal<JournalEntry | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  protected readonly reversing = signal(false); // the question is open
  protected readonly canReverse = computed(() => {
    const entry = this.entry();
    return (
      this.auth.roles().includes('ADMIN') &&
      entry !== null &&
      entry.sourceType === null && // the app wrote it: it follows its document
      entry.reversalOfId === null &&
      entry.reversedById === null
    );
  });

  // the document that wrote this entry, or null when a person wrote it
  protected readonly source = computed(() => {
    const type = this.entry()?.sourceType;
    return type ? JOURNAL_SOURCES[type] : null;
  });

  private readonly version = signal(0); // +1 = read the same entry again

  constructor() {
    // An effect and not ngOnInit: the link to the reversal changes only :id, so Angular
    // keeps this component and ngOnInit doesn't run a second time.
    effect((onCleanup) => {
      const id = this.id();
      this.version();
      const call = untracked(() => this.load(id));
      onCleanup(() => call.unsubscribe());
    });
  }

  protected askReverse(): void {
    this.notice.set(null);
    this.reversing.set(true);
  }

  protected reversed(reversal: JournalEntry): void {
    this.notice.set(`${reversal.number} is saved: it takes back this entry.`);
  }

  // read it again: now it has a reversal, from us or from someone else
  protected closed(): void {
    this.reversing.set(false);
    this.version.update((v) => v + 1);
  }

  private load(id: number) {
    const shown = this.entry();
    if (shown && shown.id !== id) {
      this.entry.set(null);
      this.notice.set(null); // it was about the other entry
    }
    this.error.set(null);
    return this.api.findOne(id).subscribe({
      next: (entry) => this.entry.set(entry),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
