import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the CustomerReturn DTOs in the backend

// one row of the list
export interface CustomerReturnSummary {
  id: number;
  number: string;
  deliveryId: number;
  deliveryNumber: string;
  customerName: string;
  warehouseName: string;
  returnDate: string; // 2026-12-23
  reason: string;
}

export interface CustomerReturnLine {
  id: number;
  productId: number;
  sku: string;
  description: string;
  quantity: number;
  toCreditQty: number; // the part that is already on an invoice: it needs a credit note
}

export interface CustomerReturn extends CustomerReturnSummary {
  salesOrderId: number;
  orderNumber: string;
  createdBy: string;
  createdAt: string;
  lines: CustomerReturnLine[];
}

export interface CustomerReturnRequest {
  deliveryId: number;
  returnDate: string;
  reason: string;
  lines: { deliveryLineId: number; quantity: number }[];
}

// no update and no delete: a return never changes
@Injectable({ providedIn: 'root' })
export class CustomerReturnsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<CustomerReturnSummary>> {
    return this.http.get<Page<CustomerReturnSummary>>('/api/customer-returns', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<CustomerReturn> {
    return this.http.get<CustomerReturn>(`/api/customer-returns/${id}`);
  }

  create(request: CustomerReturnRequest): Observable<CustomerReturn> {
    return this.http.post<CustomerReturn>('/api/customer-returns', request);
  }
}
