import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as PartnerRequest and PartnerResponse in the backend

export interface PartnerRequest {
  code: string;
  name: string;
  customer: boolean;
  supplier: boolean;
  taxId: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  paymentTermsDays: number;
  creditLimit: number | null; // null = no limit, 0 = no credit
  notes: string | null;
}

export interface Partner extends PartnerRequest {
  id: number;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class PartnersApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<Partner>> {
    return this.http.get<Page<Partner>>('/api/partners', { params: toParams(query) });
  }

  create(request: PartnerRequest): Observable<Partner> {
    return this.http.post<Partner>('/api/partners', request);
  }

  update(id: number, request: PartnerRequest): Observable<Partner> {
    return this.http.put<Partner>(`/api/partners/${id}`, request);
  }
}
