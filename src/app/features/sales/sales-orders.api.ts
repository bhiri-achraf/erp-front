import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';
import { CustomerInvoiceSummary } from '../invoicing/customer-invoices.api';
import { CustomerReturnSummary } from './customer-returns.api';
import { DeliverySummary } from './deliveries.api';

// The same shapes as the DTOs of sales in the backend

export type SalesStatus = 'DRAFT' | 'CONFIRMED' | 'PARTIALLY_DELIVERED' | 'DELIVERED' | 'CANCELLED';

export interface SalesOrderFilters {
  search: string;
  status: SalesStatus | '';
}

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
  toInvoiceQty: number; // delivered, not on an invoice, and the customer kept it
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

// everything that was made from one order
export interface SalesOrderDocuments {
  deliveries: DeliverySummary[];
  returns: CustomerReturnSummary[];
  invoices: CustomerInvoiceSummary[];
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

// what the next invoice will have
export function linesToInvoice(order: SalesOrder): SalesOrderLine[] {
  return order.lines.filter((line) => line.toInvoiceQty > 0);
}

@Injectable({ providedIn: 'root' })
export class SalesOrdersApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery & SalesOrderFilters): Observable<Page<SalesOrderSummary>> {
    return this.http.get<Page<SalesOrderSummary>>('/api/sales-orders', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<SalesOrder> {
    return this.http.get<SalesOrder>(`/api/sales-orders/${id}`);
  }

  findDocuments(id: number): Observable<SalesOrderDocuments> {
    return this.http.get<SalesOrderDocuments>(`/api/sales-orders/${id}/documents`);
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
