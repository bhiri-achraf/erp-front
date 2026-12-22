import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the GoodsReceipt DTOs in the backend

// one row of the list
export interface GoodsReceiptSummary {
  id: number;
  number: string;
  purchaseOrderId: number;
  orderNumber: string;
  supplierName: string;
  warehouseName: string;
  receiptDate: string; // 2026-12-22
  createdBy: string;
}

export interface GoodsReceiptLine {
  id: number;
  productId: number;
  sku: string;
  description: string;
  quantity: number;
}

export interface GoodsReceipt extends GoodsReceiptSummary {
  notes: string | null;
  createdAt: string;
  lines: GoodsReceiptLine[];
}

// no product, price or warehouse: the backend takes them from the order
export interface GoodsReceiptRequest {
  purchaseOrderId: number;
  receiptDate: string;
  notes: string | null;
  lines: { orderLineId: number; quantity: number }[];
}

// no update and no delete: a receipt never changes
@Injectable({ providedIn: 'root' })
export class GoodsReceiptsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<GoodsReceiptSummary>> {
    return this.http.get<Page<GoodsReceiptSummary>>('/api/goods-receipts', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<GoodsReceipt> {
    return this.http.get<GoodsReceipt>(`/api/goods-receipts/${id}`);
  }

  create(request: GoodsReceiptRequest): Observable<GoodsReceipt> {
    return this.http.post<GoodsReceipt>('/api/goods-receipts', request);
  }
}
