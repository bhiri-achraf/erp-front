import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';
import { InvoiceStatus } from '../invoicing/customer-invoices.api';

// The same shapes as the SupplierBill DTOs in the backend

// one row of the list
export interface SupplierBillSummary {
  id: number;
  number: string; // ours: BILL-2026-00001
  purchaseOrderId: number;
  orderNumber: string;
  supplierName: string;
  supplierReference: string; // theirs: the number printed on the paper
  billDate: string; // 2026-12-22
  dueDate: string;
  total: number;
  amountPaid: number;
  remaining: number;
  status: InvoiceStatus;
  overdue: boolean; // the due date is passed and something is left to pay
  cancelledAt: string | null;
}

export interface SupplierBillLine {
  id: number;
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineSubtotal: number;
  lineTax: number;
  lineTotal: number;
}

export interface SupplierBill extends SupplierBillSummary {
  supplierId: number;
  subtotal: number;
  taxTotal: number;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  lines: SupplierBillLine[];
}

// no prices: the backend takes them from the order, and compares with the total of the paper
export interface SupplierBillRequest {
  purchaseOrderId: number;
  supplierReference: string;
  billDate: string;
  dueDate: string | null; // null = the payment terms of the supplier
  total: number;
  notes: string | null;
  lines: { orderLineId: number; quantity: number }[];
}

// no update and no delete: a wrong bill is cancelled
@Injectable({ providedIn: 'root' })
export class SupplierBillsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<SupplierBillSummary>> {
    return this.http.get<Page<SupplierBillSummary>>('/api/supplier-bills', {
      params: toParams(query),
    });
  }

  // everything we still have to pay to this supplier, the oldest first
  findOpen(supplierId: number): Observable<SupplierBillSummary[]> {
    return this.http.get<SupplierBillSummary[]>('/api/supplier-bills/open', {
      params: { supplierId },
    });
  }

  findOne(id: number): Observable<SupplierBill> {
    return this.http.get<SupplierBill>(`/api/supplier-bills/${id}`);
  }

  create(request: SupplierBillRequest): Observable<SupplierBill> {
    return this.http.post<SupplierBill>('/api/supplier-bills', request);
  }

  cancel(id: number): Observable<SupplierBill> {
    return this.http.post<SupplierBill>(`/api/supplier-bills/${id}/cancel`, {});
  }
}
