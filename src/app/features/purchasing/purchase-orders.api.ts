import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the DTOs of purchase in the backend

export type PurchaseStatus =
  'DRAFT' | 'CONFIRMED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';

// one row of the list
export interface PurchaseOrderSummary {
  id: number;
  number: string;
  supplierName: string;
  warehouseName: string;
  status: PurchaseStatus;
  orderDate: string; // 2026-12-22
  expectedDate: string | null;
  total: number;
}

export interface PurchaseOrderLine {
  id: number;
  lineNo: number;
  productId: number;
  sku: string;
  description: string; // the product's name on the day of the order
  quantity: number;
  receivedQty: number;
  invoicedQty: number; // already on a supplier bill
  unitPrice: number;
  taxRate: number;
  lineSubtotal: number;
  lineTax: number;
  lineTotal: number;
}

export interface PurchaseOrder extends PurchaseOrderSummary {
  supplierId: number;
  warehouseId: number;
  subtotal: number;
  taxTotal: number;
  notes: string | null;
  confirmedAt: string | null;
  createdBy: string;
  createdAt: string;
  lockVersion: number;
  lines: PurchaseOrderLine[];
}

export interface PurchaseOrderLineRequest {
  productId: number;
  quantity: number;
  unitPrice: number;
}

// no number, status or totals: the backend decides them
export interface PurchaseOrderRequest {
  supplierId: number;
  warehouseId: number;
  orderDate: string;
  expectedDate: string | null;
  notes: string | null;
  lines: PurchaseOrderLineRequest[];
}

export interface LineToBill extends PurchaseOrderLine {
  toBill: number;
}

// what was received and is not on a bill yet, like getToBillQty in PurchaseOrderLine.java
export function linesToBill(order: PurchaseOrder): LineToBill[] {
  return (
    order.lines
      // 0.3 - 0.1 is 0.19999999999999998 in JavaScript
      .map((line) => ({
        ...line,
        toBill: Number((line.receivedQty - line.invoicedQty).toFixed(3)),
      }))
      .filter((line) => line.toBill > 0)
  );
}

@Injectable({ providedIn: 'root' })
export class PurchaseOrdersApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<PurchaseOrderSummary>> {
    return this.http.get<Page<PurchaseOrderSummary>>('/api/purchase-orders', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<PurchaseOrder> {
    return this.http.get<PurchaseOrder>(`/api/purchase-orders/${id}`);
  }

  create(request: PurchaseOrderRequest): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>('/api/purchase-orders', request);
  }

  // lockVersion is the version we read: if someone saved the order after that,
  // the backend refuses our change (409)
  update(id: number, order: PurchaseOrderRequest, lockVersion: number): Observable<PurchaseOrder> {
    return this.http.put<PurchaseOrder>(`/api/purchase-orders/${id}`, { order, lockVersion });
  }

  confirm(id: number): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(`/api/purchase-orders/${id}/confirm`, null);
  }

  cancel(id: number): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(`/api/purchase-orders/${id}/cancel`, null);
  }
}
