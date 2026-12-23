import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the Delivery DTOs in the backend

// one row of the list
export interface DeliverySummary {
  id: number;
  number: string;
  salesOrderId: number;
  orderNumber: string;
  customerName: string;
  warehouseName: string;
  deliveryDate: string; // 2026-12-22
  createdBy: string;
}

export interface DeliveryLine {
  id: number;
  productId: number;
  sku: string;
  description: string;
  quantity: number;
  returnedQty: number; // how much came back
}

export interface Delivery extends DeliverySummary {
  notes: string | null;
  createdAt: string;
  lines: DeliveryLine[];
}

// no product, price or warehouse: the backend takes them from the order
export interface DeliveryRequest {
  salesOrderId: number;
  deliveryDate: string;
  notes: string | null;
  lines: { orderLineId: number; quantity: number }[];
}

// no update and no delete: a delivery never changes
@Injectable({ providedIn: 'root' })
export class DeliveriesApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<DeliverySummary>> {
    return this.http.get<Page<DeliverySummary>>('/api/deliveries', {
      params: toParams(query),
    });
  }

  findOne(id: number): Observable<Delivery> {
    return this.http.get<Delivery>(`/api/deliveries/${id}`);
  }

  create(request: DeliveryRequest): Observable<Delivery> {
    return this.http.post<Delivery>('/api/deliveries', request);
  }
}
