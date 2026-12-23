import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the JournalEntry DTOs in the backend

export type JournalSource =
  | 'CUSTOMER_INVOICE'
  | 'CUSTOMER_PAYMENT'
  | 'CREDIT_NOTE'
  | 'CUSTOMER_REFUND'
  | 'SUPPLIER_BILL'
  | 'SUPPLIER_PAYMENT';

// The page of the document that wrote an entry.
// undo = how to take the entry back.
export const JOURNAL_SOURCES: Record<JournalSource, { label: string; path: string; undo: string }> =
  {
    CUSTOMER_INVOICE: {
      label: 'Customer invoice',
      path: '/invoices',
      undo: 'To take it back, write a credit note for the invoice.',
    },
    CREDIT_NOTE: {
      label: 'Credit note',
      path: '/credit-notes',
      undo: "A credit note can't be cancelled, so this entry stays.",
    },
    CUSTOMER_PAYMENT: {
      label: 'Customer payment',
      path: '/payments',
      undo: 'To take it back, cancel the payment.',
    },
    CUSTOMER_REFUND: {
      label: 'Refund',
      path: '/refunds',
      undo: 'To take it back, cancel the refund.',
    },
    SUPPLIER_BILL: {
      label: 'Supplier bill',
      path: '/supplier-bills',
      undo: 'To take it back, cancel the bill.',
    },
    SUPPLIER_PAYMENT: {
      label: 'Supplier payment',
      path: '/supplier-payments',
      undo: 'To take it back, cancel the payment.',
    },
  };

// one row of the list
export interface JournalEntrySummary {
  id: number;
  number: string;
  entryDate: string; // 2026-12-23
  description: string;
  total: number; // the debits, which are equal to the credits
}

export interface JournalEntry extends JournalEntrySummary {
  sourceType: JournalSource | null; // null = a person wrote it
  sourceId: number | null;
  reversalOfId: number | null; // the entry this one takes back
  reversalOfNumber: string | null;
  reversedById: number | null; // the entry that takes this one back
  reversedByNumber: string | null;
  createdBy: string;
  createdAt: string;
  lines: {
    id: number;
    accountId: number;
    accountCode: string;
    accountName: string;
    debit: number; // one of the two is always 0
    credit: number;
  }[];
}

export interface JournalEntryRequest {
  entryDate: string;
  description: string;
  lines: { accountId: number; debit: number | null; credit: number | null }[];
}

// no update and no delete: a wrong entry is reversed
@Injectable({ providedIn: 'root' })
export class JournalEntriesApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<JournalEntrySummary>> {
    return this.http.get<Page<JournalEntrySummary>>('/api/journal-entries', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<JournalEntry> {
    return this.http.get<JournalEntry>(`/api/journal-entries/${id}`);
  }

  create(request: JournalEntryRequest): Observable<JournalEntry> {
    return this.http.post<JournalEntry>('/api/journal-entries', request);
  }

  // the answer is the new entry, the one that takes the other back
  reverse(id: number): Observable<JournalEntry> {
    return this.http.post<JournalEntry>(`/api/journal-entries/${id}/reverse`, {});
  }
}
