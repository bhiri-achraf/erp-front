import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the CreditNote DTOs in the backend

// one row of the list
export interface CreditNoteSummary {
  id: number;
  number: string;
  invoiceId: number;
  invoiceNumber: string;
  customerName: string;
  issueDate: string; // 2026-12-23
  reason: string;
  total: number;
}

export interface CreditNote extends CreditNoteSummary {
  customerTaxId: string | null;
  customerAddress: string | null;
  subtotal: number;
  taxTotal: number;
  createdBy: string;
  createdAt: string;
  lines: {
    id: number;
    sku: string;
    description: string;
    quantity: number;
    unitPrice: number;
    discountRate: number; // 10 = 10%
    taxRate: number;
    lineSubtotal: number;
    lineTax: number;
    lineTotal: number;
  }[];
}

// no prices: the backend takes them from the invoice
export interface CreditNoteRequest {
  invoiceId: number;
  reason: string;
  lines: { invoiceLineId: number; quantity: number }[];
}

// no update and no delete: the customer already has the paper
@Injectable({ providedIn: 'root' })
export class CreditNotesApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<CreditNoteSummary>> {
    return this.http.get<Page<CreditNoteSummary>>('/api/credit-notes', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<CreditNote> {
    return this.http.get<CreditNote>(`/api/credit-notes/${id}`);
  }

  create(request: CreditNoteRequest): Observable<CreditNote> {
    return this.http.post<CreditNote>('/api/credit-notes', request);
  }
}
