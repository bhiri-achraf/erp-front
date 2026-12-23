import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomerInvoiceSummary } from '../invoicing/customer-invoices.api';
import { SupplierBillSummary } from '../purchasing/supplier-bills.api';
import { SalesOrderSummary } from '../sales/sales-orders.api';

// The same shapes as the DTOs of dashboard in the backend.
// Each list has 5 rows at most, but the counts and the amounts include everything.

export interface AmountDue {
  count: number;
  amount: number;
}

export interface MoneyOverview {
  salesThisMonth: number; // without tax, minus the credit notes
  salesLastMonth: number; // the whole month
  lateInvoices: AmountDue;
  oldestLateInvoices: CustomerInvoiceSummary[];
  billsToPay: AmountDue; // late, or due in the next 7 days
  nextBills: SupplierBillSummary[];
}

export interface LowStock {
  productId: number;
  sku: string;
  name: string;
  available: number; // in all the warehouses, without what is reserved
  reorderLevel: number;
}

export interface WorkOverview {
  ordersToDeliver: number;
  nextOrders: SalesOrderSummary[];
  lowStockProducts: number;
  lowestStock: LowStock[];
}

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  // only for admins: the backend answers 403 to the others
  money(): Observable<MoneyOverview> {
    return this.http.get<MoneyOverview>('/api/dashboard/money');
  }

  work(): Observable<WorkOverview> {
    return this.http.get<WorkOverview>('/api/dashboard/work');
  }
}
