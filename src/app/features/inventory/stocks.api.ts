import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the DTOs of stock in the backend

export interface StockLevel {
  id: number;
  productId: number;
  productName: string;
  warehouseId: number;
  warehouseName: string;
  quantityOnHand: number;
  quantityReserved: number;
  available: number; // on hand - reserved
  updatedAt: string | null;
}

export type StockType = 'RECEIPT' | 'DELIVERY' | 'RETURN' | 'ADJUSTMENT';

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  warehouseId: number;
  warehouseName: string;
  type: StockType;
  quantity: number; // +10 = comes in, -4 = goes out
  unitCost: number;
  note: string | null;
  createdAt: string;
  createdBy: string;
}

export interface StockAdjustmentRequest {
  productId: number;
  warehouseId: number;
  quantity: number;
  note: string;
}

@Injectable({ providedIn: 'root' })
export class StocksApi {
  private readonly http = inject(HttpClient);

  levels(query: PageQuery): Observable<Page<StockLevel>> {
    return this.http.get<Page<StockLevel>>('/api/stocks/levels', { params: toParams(query) });
  }

  movements(query: PageQuery): Observable<Page<StockMovement>> {
    return this.http.get<Page<StockMovement>>('/api/stocks/movements', {
      params: toParams(query),
    });
  }

  // the only way to change the stock by hand: it adds a movement
  adjust(request: StockAdjustmentRequest): Observable<StockLevel> {
    return this.http.post<StockLevel>('/api/stocks/adjustments', request);
  }
}
