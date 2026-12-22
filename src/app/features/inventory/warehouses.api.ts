import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

// The same shapes as WarehouseRequest and WarehouseResponse in the backend

export interface WarehouseRequest {
  code: string;
  name: string;
  address: string | null;
  city: string | null;
  active: boolean;
}

export interface Warehouse extends WarehouseRequest {
  id: number;
}

@Injectable({ providedIn: 'root' })
export class WarehousesApi {
  private readonly http = inject(HttpClient);

  // the whole list, not a page: a company has few warehouses
  findAll(): Observable<Warehouse[]> {
    return this.http.get<Warehouse[]>('/api/warehouses');
  }

  create(request: WarehouseRequest): Observable<Warehouse> {
    return this.http.post<Warehouse>('/api/warehouses', request);
  }

  update(id: number, request: WarehouseRequest): Observable<Warehouse> {
    return this.http.put<Warehouse>(`/api/warehouses/${id}`, request);
  }
}
