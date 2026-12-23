import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the CustomerPayment DTOs in the backend

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'CHEQUE' | 'CARD';

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank transfer',
  CHEQUE: 'Cheque',
  CARD: 'Card',
};

// one row of the list
export interface CustomerPaymentSummary {
  id: number;
  number: string;
  customerName: string;
  paymentDate: string; // 2026-12-22
  method: PaymentMethod;
  reference: string | null; // the cheque number, the bank transfer number...
  amount: number;
  cancelledAt: string | null;
}

export interface CustomerPayment extends CustomerPaymentSummary {
  customerId: number;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  lines: { id: number; invoiceId: number; invoiceNumber: string; amount: number }[];
}

// no total: it is the sum of the lines
export interface CustomerPaymentRequest {
  customerId: number;
  paymentDate: string;
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  lines: { invoiceId: number; amount: number }[];
}

// no update and no delete: a wrong payment is cancelled
@Injectable({ providedIn: 'root' })
export class CustomerPaymentsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<CustomerPaymentSummary>> {
    return this.http.get<Page<CustomerPaymentSummary>>('/api/customer-payments', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<CustomerPayment> {
    return this.http.get<CustomerPayment>(`/api/customer-payments/${id}`);
  }

  create(request: CustomerPaymentRequest): Observable<CustomerPayment> {
    return this.http.post<CustomerPayment>('/api/customer-payments', request);
  }

  cancel(id: number): Observable<CustomerPayment> {
    return this.http.post<CustomerPayment>(`/api/customer-payments/${id}/cancel`, {});
  }
}
