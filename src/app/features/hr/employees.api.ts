import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';

// The same shapes as EmployeeRequest and EmployeeResponse in the backend.
// Dates are texts like "2026-03-01", what <input type="date"> gives.
export interface EmployeeRequest {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  jobTitle: string;
  departmentId: number;
  managerId: number | null;
  hireDate: string;
  baseSalary: number;
}

export interface Employee extends EmployeeRequest {
  id: number;
  departmentName: string;
  managerName: string | null;
  terminationDate: string | null;
  status: EmployeeStatus;
}

// /api/employees: the backend accepts only ADMIN, because of the salaries
@Injectable({ providedIn: 'root' })
export class EmployeesApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<Employee>> {
    return this.http.get<Page<Employee>>('/api/employees', { params: toParams(query) });
  }

  // for a <select>: 100 is the biggest page the backend gives (MAX_SIZE in Paging.java)
  options(): Observable<Employee[]> {
    return this.findAll({ page: 0, size: 100, sort: 'lastName,asc' }).pipe(
      map((page) => page.items),
    );
  }

  create(request: EmployeeRequest): Observable<Employee> {
    return this.http.post<Employee>('/api/employees', request);
  }

  update(id: number, request: EmployeeRequest): Observable<Employee> {
    return this.http.put<Employee>(`/api/employees/${id}`, request);
  }

  terminate(id: number, terminationDate: string): Observable<Employee> {
    return this.http.post<Employee>(`/api/employees/${id}/terminate`, { terminationDate });
  }
}
