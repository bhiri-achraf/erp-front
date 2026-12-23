import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guards';
import { AppLayoutComponent } from './layout/app-layout.component';
import { AuthLayoutComponent } from './layout/auth-layout.component';

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'login' },
      {
        path: 'login',
        title: 'Log in · ERP',
        loadComponent: () => import('./auth/login/login.component').then((m) => m.LoginComponent),
      },
    ],
  },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard · ERP',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'purchase-orders',
        title: 'Purchase orders · ERP',
        loadComponent: () =>
          import('./features/purchasing/purchase-order-list/purchase-order-list.component').then(
            (m) => m.PurchaseOrderListComponent,
          ),
      },
      {
        path: 'purchase-orders/new',
        title: 'New purchase order · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/purchasing/purchase-order-form/purchase-order-form.component').then(
            (m) => m.PurchaseOrderFormComponent,
          ),
      },
      {
        path: 'purchase-orders/:id',
        title: 'Purchase order · ERP',
        loadComponent: () =>
          import('./features/purchasing/purchase-order-detail/purchase-order-detail.component').then(
            (m) => m.PurchaseOrderDetailComponent,
          ),
      },
      {
        path: 'purchase-orders/:id/edit',
        title: 'Edit purchase order · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/purchasing/purchase-order-form/purchase-order-form.component').then(
            (m) => m.PurchaseOrderFormComponent,
          ),
      },
      {
        path: 'purchase-orders/:id/receive',
        title: 'Receive goods · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/purchasing/goods-receipt-form/goods-receipt-form.component').then(
            (m) => m.GoodsReceiptFormComponent,
          ),
      },
      {
        path: 'purchase-orders/:id/bill',
        title: 'Enter supplier bill · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/purchasing/supplier-bill-form/supplier-bill-form.component').then(
            (m) => m.SupplierBillFormComponent,
          ),
      },
      {
        path: 'goods-receipts/:id',
        title: 'Goods receipt · ERP',
        loadComponent: () =>
          import('./features/purchasing/goods-receipt-detail/goods-receipt-detail.component').then(
            (m) => m.GoodsReceiptDetailComponent,
          ),
      },
      {
        path: 'goods-receipts',
        title: 'Goods receipts · ERP',
        loadComponent: () =>
          import('./features/purchasing/goods-receipt-list/goods-receipt-list.component').then(
            (m) => m.GoodsReceiptListComponent,
          ),
      },
      {
        path: 'supplier-bills/:id',
        title: 'Supplier bill · ERP',
        loadComponent: () =>
          import('./features/purchasing/supplier-bill-detail/supplier-bill-detail.component').then(
            (m) => m.SupplierBillDetailComponent,
          ),
      },
      {
        path: 'supplier-bills',
        title: 'Supplier bills · ERP',
        loadComponent: () =>
          import('./features/purchasing/supplier-bill-list/supplier-bill-list.component').then(
            (m) => m.SupplierBillListComponent,
          ),
      },
      {
        path: 'supplier-payments/new',
        title: 'Pay supplier · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/purchasing/supplier-payment-form/supplier-payment-form.component').then(
            (m) => m.SupplierPaymentFormComponent,
          ),
      },
      {
        path: 'supplier-payments/:id',
        title: 'Supplier payment · ERP',
        loadComponent: () =>
          import('./features/purchasing/supplier-payment-detail/supplier-payment-detail.component').then(
            (m) => m.SupplierPaymentDetailComponent,
          ),
      },
      {
        path: 'supplier-payments',
        title: 'Supplier payments · ERP',
        loadComponent: () =>
          import('./features/purchasing/supplier-payment-list/supplier-payment-list.component').then(
            (m) => m.SupplierPaymentListComponent,
          ),
      },
      {
        path: 'sales-orders',
        title: 'Sales orders · ERP',
        loadComponent: () =>
          import('./features/sales/sales-order-list/sales-order-list.component').then(
            (m) => m.SalesOrderListComponent,
          ),
      },
      {
        path: 'sales-orders/new',
        title: 'New sales order · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/sales/sales-order-form/sales-order-form.component').then(
            (m) => m.SalesOrderFormComponent,
          ),
      },
      {
        path: 'sales-orders/:id',
        title: 'Sales order · ERP',
        loadComponent: () =>
          import('./features/sales/sales-order-detail/sales-order-detail.component').then(
            (m) => m.SalesOrderDetailComponent,
          ),
      },
      {
        path: 'sales-orders/:id/edit',
        title: 'Edit sales order · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/sales/sales-order-form/sales-order-form.component').then(
            (m) => m.SalesOrderFormComponent,
          ),
      },
      {
        path: 'sales-orders/:id/deliver',
        title: 'Deliver goods · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/sales/delivery-form/delivery-form.component').then(
            (m) => m.DeliveryFormComponent,
          ),
      },
      {
        path: 'deliveries/:id/return',
        title: 'Return goods · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/sales/return-form/return-form.component').then(
            (m) => m.ReturnFormComponent,
          ),
      },
      {
        path: 'returns/:id',
        title: 'Return · ERP',
        loadComponent: () =>
          import('./features/sales/return-detail/return-detail.component').then(
            (m) => m.ReturnDetailComponent,
          ),
      },
      {
        path: 'returns',
        title: 'Returns · ERP',
        loadComponent: () =>
          import('./features/sales/return-list/return-list.component').then(
            (m) => m.ReturnListComponent,
          ),
      },
      {
        path: 'deliveries/:id',
        title: 'Delivery · ERP',
        loadComponent: () =>
          import('./features/sales/delivery-detail/delivery-detail.component').then(
            (m) => m.DeliveryDetailComponent,
          ),
      },
      {
        path: 'deliveries',
        title: 'Deliveries · ERP',
        loadComponent: () =>
          import('./features/sales/delivery-list/delivery-list.component').then(
            (m) => m.DeliveryListComponent,
          ),
      },
      {
        path: 'stock-levels',
        title: 'Stock levels · ERP',
        loadComponent: () =>
          import('./features/inventory/stock-level-list/stock-level-list.component').then(
            (m) => m.StockLevelListComponent,
          ),
      },
      {
        path: 'stock-movements',
        title: 'Stock movements · ERP',
        loadComponent: () =>
          import('./features/inventory/stock-movement-list/stock-movement-list.component').then(
            (m) => m.StockMovementListComponent,
          ),
      },
      {
        path: 'warehouses',
        title: 'Warehouses · ERP',
        loadComponent: () =>
          import('./features/inventory/warehouse-list/warehouse-list.component').then(
            (m) => m.WarehouseListComponent,
          ),
      },
      {
        path: 'invoices/:id/credit',
        title: 'New credit note · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/invoicing/credit-note-form/credit-note-form.component').then(
            (m) => m.CreditNoteFormComponent,
          ),
      },
      {
        path: 'credit-notes/:id',
        title: 'Credit note · ERP',
        loadComponent: () =>
          import('./features/invoicing/credit-note-detail/credit-note-detail.component').then(
            (m) => m.CreditNoteDetailComponent,
          ),
      },
      {
        path: 'credit-notes',
        title: 'Credit notes · ERP',
        loadComponent: () =>
          import('./features/invoicing/credit-note-list/credit-note-list.component').then(
            (m) => m.CreditNoteListComponent,
          ),
      },
      {
        path: 'invoices/:id/refund',
        title: 'Record refund · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/invoicing/refund-form/refund-form.component').then(
            (m) => m.RefundFormComponent,
          ),
      },
      {
        path: 'refunds/:id',
        title: 'Refund · ERP',
        loadComponent: () =>
          import('./features/invoicing/refund-detail/refund-detail.component').then(
            (m) => m.RefundDetailComponent,
          ),
      },
      {
        path: 'refunds',
        title: 'Refunds · ERP',
        loadComponent: () =>
          import('./features/invoicing/refund-list/refund-list.component').then(
            (m) => m.RefundListComponent,
          ),
      },
      {
        path: 'invoices/:id',
        title: 'Invoice · ERP',
        loadComponent: () =>
          import('./features/invoicing/invoice-detail/invoice-detail.component').then(
            (m) => m.InvoiceDetailComponent,
          ),
      },
      {
        path: 'invoices',
        title: 'Invoices · ERP',
        loadComponent: () =>
          import('./features/invoicing/invoice-list/invoice-list.component').then(
            (m) => m.InvoiceListComponent,
          ),
      },
      {
        path: 'payments/new',
        title: 'Record payment · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/invoicing/payment-form/payment-form.component').then(
            (m) => m.PaymentFormComponent,
          ),
      },
      {
        path: 'payments/:id',
        title: 'Payment · ERP',
        loadComponent: () =>
          import('./features/invoicing/payment-detail/payment-detail.component').then(
            (m) => m.PaymentDetailComponent,
          ),
      },
      {
        path: 'payments',
        title: 'Payments · ERP',
        loadComponent: () =>
          import('./features/invoicing/payment-list/payment-list.component').then(
            (m) => m.PaymentListComponent,
          ),
      },
      {
        path: 'journal-entries/new',
        title: 'New journal entry · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/accounting/journal-entry-form/journal-entry-form.component').then(
            (m) => m.JournalEntryFormComponent,
          ),
      },
      {
        path: 'journal-entries/:id',
        title: 'Journal entry · ERP',
        loadComponent: () =>
          import('./features/accounting/journal-entry-detail/journal-entry-detail.component').then(
            (m) => m.JournalEntryDetailComponent,
          ),
      },
      {
        path: 'journal-entries',
        title: 'Journal entries · ERP',
        loadComponent: () =>
          import('./features/accounting/journal-entry-list/journal-entry-list.component').then(
            (m) => m.JournalEntryListComponent,
          ),
      },
      {
        path: 'trial-balance',
        title: 'Trial balance · ERP',
        loadComponent: () =>
          import('./features/accounting/trial-balance/trial-balance.component').then(
            (m) => m.TrialBalanceComponent,
          ),
      },
      {
        path: 'accounts',
        title: 'Chart of accounts · ERP',
        loadComponent: () =>
          import('./features/accounting/account-list/account-list.component').then(
            (m) => m.AccountListComponent,
          ),
      },
      {
        path: 'products',
        title: 'Products · ERP',
        loadComponent: () =>
          import('./features/catalog/product-list/product-list.component').then(
            (m) => m.ProductListComponent,
          ),
      },
      {
        path: 'product-categories',
        title: 'Product categories · ERP',
        loadComponent: () =>
          import('./features/catalog/product-category-list/product-category-list.component').then(
            (m) => m.ProductCategoryListComponent,
          ),
      },
      {
        path: 'tax-rates',
        title: 'Taxes · ERP',
        loadComponent: () =>
          import('./features/catalog/tax-rate-list/tax-rate-list.component').then(
            (m) => m.TaxRateListComponent,
          ),
      },
      {
        path: 'units',
        title: 'Units · ERP',
        loadComponent: () =>
          import('./features/catalog/unit-list/unit-list.component').then(
            (m) => m.UnitListComponent,
          ),
      },
      {
        path: 'partners',
        title: 'Partners · ERP',
        loadComponent: () =>
          import('./features/partners/partner-list/partner-list.component').then(
            (m) => m.PartnerListComponent,
          ),
      },
      {
        path: 'employees',
        title: 'Employees · ERP',
        canActivate: [roleGuard('ADMIN', 'VIEWER')],
        loadComponent: () =>
          import('./features/hr/employee-list/employee-list.component').then(
            (m) => m.EmployeeListComponent,
          ),
      },
      {
        path: 'departments',
        title: 'Departments · ERP',
        loadComponent: () =>
          import('./features/hr/department-list/department-list.component').then(
            (m) => m.DepartmentListComponent,
          ),
      },
      {
        path: 'users',
        title: 'Users · ERP',
        canActivate: [roleGuard('ADMIN', 'VIEWER')],
        loadComponent: () =>
          import('./features/users/user-list/user-list.component').then((m) => m.UserListComponent),
      },
      {
        path: 'users/new',
        title: 'Create user · ERP',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/users/user-form/user-form.component').then((m) => m.UserFormComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
