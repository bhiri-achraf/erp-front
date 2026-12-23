import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the DTOs of sales in the backend

export type SalesStatus = 'DRAFT' | 'CONFIRMED' | 'PARTIALLY_DELIVERED' | 'DELIVERED' | 'CANCELLED';

// one row of the list
export interface SalesOrderSummary {
  id: number;
  number: string;
  customerName: string;
  warehouseName: string;
  status: SalesStatus;
  orderDate: string; // 2026-12-22
  expectedDate: string | null;
  total: number;
}

export interface SalesOrderLine {
  id: number;
  lineNo: number;
  productId: number;
  sku: string;
  description: string; // the product's name on the day of the order
  quantity: number;
  deliveredQty: number;
  invoicedQty: number;
  unitPrice: number;
  discountRate: number; // 10 = 10%
  taxRate: number;
  lineSubtotal: number;
  lineTax: number;
  lineTotal: number;
}

export interface SalesOrder extends SalesOrderSummary {
  customerId: number;
  warehouseId: number;
  subtotal: number;
  taxTotal: number;
  notes: string | null;
  confirmedAt: string | null;
  createdBy: string;
  createdAt: string;
  lockVersion: number;
  lines: SalesOrderLine[];
}

export interface SalesOrderLineRequest {
  productId: number;
  quantity: number;
  unitPrice: number;
  discountRate: number;
}

// no number, status or totals: the backend decides them
export interface SalesOrderRequest {
  customerId: number;
  warehouseId: number;
  orderDate: string;
  expectedDate: string | null;
  notes: string | null;
  lines: SalesOrderLineRequest[];
}

// what was delivered and is not on an invoice yet, like getToInvoiceQty in SalesOrderLine.java
export function linesToInvoice(order: SalesOrder): (SalesOrderLine & { toInvoice: number })[] {
  return (
    order.lines
      // 0.3 - 0.1 is 0.19999999999999998 in JavaScript
      .map((line) => ({
        ...line,
        toInvoice: Number((line.deliveredQty - line.invoicedQty).toFixed(3)),
      }))
      .filter((line) => line.toInvoice > 0)
  );
}

@Injectable({ providedIn: 'root' })
export class SalesOrdersApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<SalesOrderSummary>> {
    return this.http.get<Page<SalesOrderSummary>>('/api/sales-orders', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<SalesOrder> {
    return this.http.get<SalesOrder>(`/api/sales-orders/${id}`);
  }

  create(request: SalesOrderRequest): Observable<SalesOrder> {
    return this.http.post<SalesOrder>('/api/sales-orders', request);
  }

  // lockVersion is the version we read: if someone saved the order after that,
  // the backend refuses our change (409)
  update(id: number, order: SalesOrderRequest, lockVersion: number): Observable<SalesOrder> {
    return this.http.put<SalesOrder>(`/api/sales-orders/${id}`, { order, lockVersion });
  }

  confirm(id: number): Observable<SalesOrder> {
    return this.http.post<SalesOrder>(`/api/sales-orders/${id}/confirm`, null);
  }

  cancel(id: number): Observable<SalesOrder> {
    return this.http.post<SalesOrder>(`/api/sales-orders/${id}/cancel`, null);
  }
}
