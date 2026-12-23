import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';
import { PaymentMethod } from '../invoicing/customer-payments.api';

// The same shapes as the SupplierPayment DTOs in the backend

// one row of the list
export interface SupplierPaymentSummary {
  id: number;
  number: string;
  supplierName: string;
  paymentDate: string; // 2026-12-22
  method: PaymentMethod;
  reference: string | null; // the cheque number, the bank transfer number...
  amount: number;
  cancelledAt: string | null;
}

export interface SupplierPayment extends SupplierPaymentSummary {
  supplierId: number;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  lines: {
    id: number;
    billId: number;
    billNumber: string;
    supplierReference: string; // the number printed on the paper
    amount: number;
  }[];
}

// no total: it is the sum of the lines
export interface SupplierPaymentRequest {
  supplierId: number;
  paymentDate: string;
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  lines: { billId: number; amount: number }[];
}

// no update and no delete: a wrong payment is cancelled
@Injectable({ providedIn: 'root' })
export class SupplierPaymentsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<SupplierPaymentSummary>> {
    return this.http.get<Page<SupplierPaymentSummary>>('/api/supplier-payments', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<SupplierPayment> {
    return this.http.get<SupplierPayment>(`/api/supplier-payments/${id}`);
  }

  create(request: SupplierPaymentRequest): Observable<SupplierPayment> {
    return this.http.post<SupplierPayment>('/api/supplier-payments', request);
  }

  cancel(id: number): Observable<SupplierPayment> {
    return this.http.post<SupplierPayment>(`/api/supplier-payments/${id}/cancel`, {});
  }
}
