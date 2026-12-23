import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the JournalEntry DTOs in the backend

// one row of the list
export interface JournalEntrySummary {
  id: number;
  number: string;
  entryDate: string; // 2026-12-23
  description: string;
  total: number; // the debits, which are equal to the credits
}

export interface JournalEntry extends JournalEntrySummary {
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
