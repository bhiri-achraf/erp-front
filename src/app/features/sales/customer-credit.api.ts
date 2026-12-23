import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

// The same shape as CustomerCredit.java
export interface CustomerCredit {
  creditLimit: number | null; // null = no limit
  unpaid: number; // what is left to pay on the invoices
  notInvoiced: number; // confirmed orders that are not on an invoice yet
  used: number;
  available: number | null; // null = no limit, below 0 = already over it
}

@Injectable({ providedIn: 'root' })
export class CustomerCreditApi {
  private readonly http = inject(HttpClient);

  findOne(customerId: number): Observable<CustomerCredit> {
    return this.http.get<CustomerCredit>(`/api/partners/${customerId}/credit`);
  }
}
