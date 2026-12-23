import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the CustomerInvoice DTOs in the backend

export type InvoiceStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'CREDITED' | 'TO_REFUND';

// one row of the list
export interface CustomerInvoiceSummary {
  id: number;
  number: string;
  salesOrderId: number;
  orderNumber: string;
  customerName: string; // the name on the day of the invoice
  issueDate: string; // 2026-12-22
  dueDate: string;
  total: number;
  amountPaid: number;
  amountCredited: number; // taken back by credit notes
  amountRefunded: number; // money we gave back
  remaining: number; // below 0 = we owe the customer
  status: InvoiceStatus;
  overdue: boolean; // the due date is passed and something is left to pay
}

export interface CustomerInvoiceLine {
  id: number;
  sku: string;
  description: string;
  quantity: number;
  creditedQty: number;
  unitPrice: number;
  discountRate: number; // 10 = 10%
  taxRate: number;
  lineSubtotal: number;
  lineTax: number;
  lineTotal: number;
}

export interface CustomerInvoice extends CustomerInvoiceSummary {
  customerId: number;
  customerTaxId: string | null;
  customerAddress: string | null;
  subtotal: number;
  taxTotal: number;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  lines: CustomerInvoiceLine[];
}

// no lines and no prices: the backend invoices everything that was delivered
export interface CustomerInvoiceRequest {
  salesOrderId: number;
  notes: string | null;
}

// no update and no delete: an invoice never changes
@Injectable({ providedIn: 'root' })
export class CustomerInvoicesApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<CustomerInvoiceSummary>> {
    return this.http.get<Page<CustomerInvoiceSummary>>('/api/customer-invoices', {
      params: toParams(query),
    });
  }

  // everything a customer still has to pay, the oldest first
  findOpen(customerId: number): Observable<CustomerInvoiceSummary[]> {
    return this.http.get<CustomerInvoiceSummary[]>('/api/customer-invoices/open', {
      params: { customerId },
    });
  }

  findOne(id: number): Observable<CustomerInvoice> {
    return this.http.get<CustomerInvoice>(`/api/customer-invoices/${id}`);
  }

  create(request: CustomerInvoiceRequest): Observable<CustomerInvoice> {
    return this.http.post<CustomerInvoice>('/api/customer-invoices', request);
  }
}
