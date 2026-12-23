import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AccountType } from './accounts.api';

// The same shapes as AccountBalance and TrialBalanceResponse in the backend

export interface AccountBalance {
  accountId: number;
  code: string;
  name: string;
  type: AccountType;
  debit: number;
  credit: number;
  balance: number; // debit - credit
}

export interface TrialBalance {
  date: string; // 2026-12-23
  totalDebit: number;
  totalCredit: number;
  accounts: AccountBalance[]; // only the accounts with entries
}

@Injectable({ providedIn: 'root' })
export class TrialBalanceApi {
  private readonly http = inject(HttpClient);

  // how much was in each account at the end of this day
  find(date: string): Observable<TrialBalance> {
    return this.http.get<TrialBalance>('/api/trial-balance', { params: { date } });
  }
}
