import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

// one row of the card, for any kind of document
export interface AttentionRow {
  id: number;
  title: string; // the customer, the supplier, the product
  detail: string; // INV-2026-00001 · 3 days late
  value: string;
  urgent: boolean;
  link?: (string | number)[]; // a product has no page of its own
}

// A title, how many there are, and the 5 most urgent ones
@Component({
  selector: 'app-attention-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card flex min-w-0 flex-col overflow-hidden' },
  template: `
    <div class="flex flex-row items-start justify-between gap-4 px-5 pt-5 pb-4">
      <div class="flex min-w-0 flex-col gap-1">
        <h2 class="text-base font-semibold text-stone-900">{{ title() }}</h2>
        <p class="text-sm text-stone-500 tabular-nums">{{ count() > 0 ? summary() : empty() }}</p>
      </div>
      <a [routerLink]="listLink()" [queryParams]="listParams()" class="link shrink-0 text-sm">{{
        listLabel()
      }}</a>
    </div>
    @if (rows().length > 0) {
      <ul class="flex flex-col divide-y divide-stone-200 border-t border-stone-200">
        @for (row of rows(); track row.id) {
          <li
            class="flex flex-row items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-stone-50/70"
          >
            <div class="flex min-w-0 flex-col gap-0.5">
              @if (row.link) {
                <a [routerLink]="row.link" class="link break-words">{{ row.title }}</a>
              } @else {
                <span class="font-medium break-words text-stone-900">{{ row.title }}</span>
              }
              <span class="text-xs" [class]="row.urgent ? 'text-red-700' : 'text-stone-500'">{{
                row.detail
              }}</span>
            </div>
            <span class="shrink-0 text-stone-900 tabular-nums">{{ row.value }}</span>
          </li>
        }
      </ul>
    }
    @if (hidden() > 0) {
      <p class="field-hint border-t border-stone-200 px-5 py-3">And {{ hidden() }} more.</p>
    }
  `,
})
export class AttentionCardComponent {
  readonly title = input.required<string>();
  readonly count = input.required<number>();
  readonly summary = input.required<string>(); // when there are some
  readonly empty = input.required<string>(); // when there are none
  readonly rows = input.required<AttentionRow[]>();
  readonly listLink = input.required<string>();
  readonly listParams = input<Record<string, string>>({}); // the filters of the list
  readonly listLabel = input.required<string>();
  protected readonly hidden = computed(() => this.count() - this.rows().length);
}
