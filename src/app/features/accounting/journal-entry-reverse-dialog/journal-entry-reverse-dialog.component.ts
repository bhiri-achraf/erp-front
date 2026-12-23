import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { errorMessage } from '../../../core/auth/api-error';
import { JournalEntriesApi, JournalEntry } from '../journal-entries.api';

// "Are you sure?" before reversing: it can't be undone.
@Component({
  selector: 'app-journal-entry-reverse-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journal-entry-reverse-dialog.component.html',
})
export class JournalEntryReverseDialogComponent {
  private readonly api = inject(JournalEntriesApi);

  readonly entry = input.required<JournalEntry>();
  readonly reversed = output<JournalEntry>();
  readonly closed = output<void>();

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.reverse(this.entry().id).subscribe({
      next: (reversal) => {
        this.reversed.emit(reversal);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
