import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

// one row of the card, for any kind of document
export interface LinkedDocument {
  kind: string; // Delivery, Invoice...
  number: string;
  link: (string | number)[];
  date: string; // 2026-12-23
  detail?: string | null;
  amount?: number; // a delivery has none
  cancelled?: boolean;
}

// "Documents": what was made from an order or an invoice. Nothing yet = no card.
@Component({
  selector: 'app-linked-documents',
  imports: [DatePipe, DecimalPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (documents().length > 0) {
      <section class="card overflow-hidden" aria-labelledby="documents-title">
        <h2 id="documents-title" class="px-4 pt-4 pb-3 text-base font-semibold text-stone-900">
          Documents
        </h2>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Number</th>
                <th scope="col">Date</th>
                <th scope="col" class="max-sm:hidden">Details</th>
                @if (hasAmounts()) {
                  <th scope="col" class="text-right">Amount</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (document of documents(); track document.number) {
                <tr>
                  <td>
                    <a [routerLink]="document.link" class="link whitespace-nowrap">{{
                      document.number
                    }}</a>
                    <span class="block text-xs text-stone-500">
                      {{ document.kind }}
                      @if (document.cancelled) {
                        <span class="font-medium text-red-700">· Cancelled</span>
                      }
                    </span>
                  </td>
                  <td class="whitespace-nowrap">{{ document.date | date: 'd MMM y' }}</td>
                  <td class="break-words max-sm:hidden">{{ document.detail || '—' }}</td>
                  @if (hasAmounts()) {
                    <td class="text-right tabular-nums">
                      @if (document.amount === undefined) {
                        —
                      } @else {
                        <span [class.line-through]="document.cancelled">{{
                          document.amount | number: '1.3-3'
                        }}</span>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }
  `,
})
export class LinkedDocumentsComponent {
  readonly documents = input.required<LinkedDocument[]>();
  protected readonly hasAmounts = computed(() =>
    this.documents().some((document) => document.amount !== undefined),
  );
}
