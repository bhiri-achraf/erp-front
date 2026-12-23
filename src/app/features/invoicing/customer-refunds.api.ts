import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';
import { PaymentMethod } from './customer-payments.api';

// The same shapes as the CustomerRefund DTOs in the backend

// one row of the list
export interface CustomerRefundSummary {
  id: number;
  number: string;
  invoiceId: number;
  invoiceNumber: string;
  customerName: string;
  refundDate: string; // 2026-12-23
  method: PaymentMethod;
  reference: string | null; // the cheque number, the bank transfer number...
  amount: number;
  cancelledAt: string | null;
}

export interface CustomerRefund extends CustomerRefundSummary {
  notes: string | null;
  createdBy: string;
  createdAt: string;
}

export interface CustomerRefundRequest {
  invoiceId: number;
  refundDate: string;
  method: PaymentMethod;
  reference: string | null;
  amount: number;
  notes: string | null;
}

// no update and no delete: a wrong refund is cancelled
@Injectable({ providedIn: 'root' })
export class CustomerRefundsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<CustomerRefundSummary>> {
    return this.http.get<Page<CustomerRefundSummary>>('/api/customer-refunds', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<CustomerRefund> {
    return this.http.get<CustomerRefund>(`/api/customer-refunds/${id}`);
  }

  create(request: CustomerRefundRequest): Observable<CustomerRefund> {
    return this.http.post<CustomerRefund>('/api/customer-refunds', request);
  }

  cancel(id: number): Observable<CustomerRefund> {
    return this.http.post<CustomerRefund>(`/api/customer-refunds/${id}/cancel`, {});
  }
}
