import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as DepartmentRequest and DepartmentResponse in the backend
export interface DepartmentRequest {
  code: string;
  name: string;
  parentId: number | null;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  parentId: number | null;
  parentName: string | null;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class DepartmentsApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<Department>> {
    return this.http.get<Page<Department>>('/api/departments', { params: toParams(query) });
  }

  // for a <select>: 100 is the biggest page the backend gives (MAX_SIZE in Paging.java)
  options(): Observable<Department[]> {
    return this.findAll({ page: 0, size: 100, sort: 'name,asc' }).pipe(map((page) => page.items));
  }

  create(request: DepartmentRequest): Observable<Department> {
    return this.http.post<Department>('/api/departments', request);
  }

  update(id: number, request: DepartmentRequest): Observable<Department> {
    return this.http.put<Department>(`/api/departments/${id}`, request);
  }
}
