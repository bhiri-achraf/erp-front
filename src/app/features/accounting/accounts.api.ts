import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

// The same shapes as AccountRequest and AccountResponse in the backend

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export const ACCOUNT_TYPES: { value: AccountType; label: string; hint: string }[] = [
  { value: 'ASSET', label: 'Asset', hint: 'what we have, or what people owe us' },
  { value: 'LIABILITY', label: 'Liability', hint: 'what we owe' },
  { value: 'EQUITY', label: 'Equity', hint: 'what the owners put in' },
  { value: 'REVENUE', label: 'Revenue', hint: 'what we earn' },
  { value: 'EXPENSE', label: 'Expense', hint: 'what we spend' },
];

export interface AccountRequest {
  code: string;
  name: string;
  type: AccountType;
  active: boolean;
}

export interface Account extends AccountRequest {
  id: number;
  system: boolean; // true = the application writes to it: only its name can change
}

@Injectable({ providedIn: 'root' })
export class AccountsApi {
  private readonly http = inject(HttpClient);

  // the whole list, in the order of the codes
  findAll(): Observable<Account[]> {
    return this.http.get<Account[]>('/api/accounts');
  }

  create(request: AccountRequest): Observable<Account> {
    return this.http.post<Account>('/api/accounts', request);
  }

  update(id: number, request: AccountRequest): Observable<Account> {
    return this.http.put<Account>(`/api/accounts/${id}`, request);
  }
}
