import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { UserResponse, UserRole } from '../../core/auth/auth.models';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// CreateUserDto in the backend
export interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  roles: UserRole[];
}

// the names shown for the roles, and the list of the form
export const ROLES: { value: UserRole; label: string; description: string }[] = [
  { value: 'ADMIN', label: 'Admin', description: 'Users and settings' },
  { value: 'MANAGER', label: 'Manager', description: 'Approvals and reports' },
  { value: 'ACCOUNTANT', label: 'Accountant', description: 'Invoices, payments, accounting' },
  { value: 'SALES', label: 'Sales', description: 'Customers and sales orders' },
  { value: 'PURCHASING', label: 'Purchasing', description: 'Suppliers and purchase orders' },
  { value: 'WAREHOUSE', label: 'Warehouse', description: 'Stock, receipts, deliveries' },
  { value: 'EMPLOYEE', label: 'Employee', description: 'Basic access' },
  { value: 'VIEWER', label: 'Viewer', description: 'Sees everything, changes nothing' },
];

// /api/users: the backend accepts only ADMIN (VIEWER can read)
@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);

  findAll(query: PageQuery): Observable<Page<UserResponse>> {
    return this.http.get<Page<UserResponse>>('/api/users', { params: toParams(query) });
  }

  create(request: CreateUserRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>('/api/users', request);
  }

  // replaces all the roles of the user
  updateRoles(id: number, roles: UserRole[]): Observable<UserResponse> {
    return this.http.put<UserResponse>(`/api/users/${id}/roles`, { roles });
  }
}
