import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

export interface Choice {
  value: string; // what the backend expects: LATE
  label: string;
}

const WAIT = 300; // ms without a new letter, before we ask the backend

// The search box and the select above a list.
// It only writes in the address (?search=client&filter=LATE), and the page reads the address:
// a link can open a filtered list, and going back finds it again.
@Component({
  selector: 'app-list-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 sm:flex-row sm:items-center', role: 'search' },
  template: `
    <input
      #box
      type="search"
      class="field-input sm:max-w-sm"
      maxlength="100"
      [placeholder]="placeholder()"
      [attr.aria-label]="placeholder()"
      [value]="text()"
      (input)="type(box.value)"
      (keydown.enter)="send(box.value)"
    />
    <div class="flex flex-row items-center gap-3">
      <select
        #select
        class="filter-select min-h-10"
        [attr.aria-label]="choiceLabel()"
        (change)="choose(select.value)"
      >
        <option value="" [selected]="!choice()">{{ allLabel() }}</option>
        @for (option of choices(); track option.value) {
          <option [value]="option.value" [selected]="option.value === choice()">
            {{ option.label }}
          </option>
        }
      </select>
      @if (active()) {
        <button type="button" class="btn-ghost" (click)="clear()">Clear</button>
      }
    </div>
  `,
})
export class ListFiltersComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly search = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly choice = input.required<string>();
  readonly choiceName = input.required<string>(); // its name in the address: filter, status
  readonly choiceLabel = input.required<string>();
  readonly choices = input.required<Choice[]>();
  readonly allLabel = input('All');

  protected readonly text = signal('');
  protected readonly active = computed(() => this.search() !== '' || this.choice() !== '');
  private sent = ''; // the last search we wrote in the address
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // the address changed without us (a link, the back button): show it.
    // Our own search is already in the box, and the user can be typing the next letter
    effect(() => {
      const search = this.search();
      if (search !== this.sent) {
        this.show(search);
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected type(text: string): void {
    this.text.set(text);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.send(text), WAIT);
  }

  protected send(text: string): void {
    clearTimeout(this.timer);
    this.sent = text.trim();
    this.write({ search: this.sent || null });
  }

  protected choose(value: string): void {
    this.write({ [this.choiceName()]: value || null });
  }

  protected clear(): void {
    this.show('');
    this.write({ search: null, [this.choiceName()]: null });
  }

  // null = not in the address. replaceUrl: one "back" leaves the list, not one per letter
  private write(params: Record<string, string | null>): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private show(search: string): void {
    clearTimeout(this.timer);
    this.sent = search;
    this.text.set(search);
  }
}

// for the inputs of a list page: no parameter in the address = ''
export function textParam(value: string | undefined): string {
  return value ?? '';
}
