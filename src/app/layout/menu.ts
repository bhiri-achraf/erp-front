import { UserRole } from '../core/auth/auth.models';
import { IconName } from '../shared/icon/icon.component';

// One entry of the sidebar: a link, or a group that opens to show its links.
export interface MenuLink {
  label: string;
  icon: IconName;
  path: string;
  roles?: UserRole[]; // shown only to these roles
}

export interface MenuGroup {
  label: string;
  icon: IconName;
  children: { label: string; path: string; roles?: UserRole[] }[];
}

export type MenuItem = MenuLink | MenuGroup;

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

export function isGroup(item: MenuItem): item is MenuGroup {
  return 'children' in item;
}

// The same modules as the database (docs/erp.dbml)
export const MENU: MenuSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', icon: 'home', path: '/dashboard' }],
  },
  {
    title: 'Operations',
    items: [
      {
        label: 'Purchasing',
        icon: 'truck',
        children: [
          { label: 'Purchase orders', path: '/purchase-orders' },
          { label: 'Goods receipts', path: '/goods-receipts' },
          { label: 'Supplier bills', path: '/supplier-bills' },
          { label: 'Supplier payments', path: '/supplier-payments' },
        ],
      },
      {
        label: 'Sales',
        icon: 'orders',
        children: [
          { label: 'Sales orders', path: '/sales-orders' },
          { label: 'Deliveries', path: '/deliveries' },
          { label: 'Returns', path: '/returns' },
        ],
      },
      {
        label: 'Inventory',
        icon: 'archive',
        children: [
          { label: 'Stock levels', path: '/stock-levels' },
          { label: 'Stock movements', path: '/stock-movements' },
          { label: 'Warehouses', path: '/warehouses' },
        ],
      },
    ],
  },
  {
    title: 'Finance',
    items: [
      {
        label: 'Invoicing',
        icon: 'file',
        children: [
          { label: 'Invoices', path: '/invoices' },
          { label: 'Credit notes', path: '/credit-notes' },
          { label: 'Payments', path: '/payments' },
          { label: 'Refunds', path: '/refunds' },
        ],
      },
      {
        label: 'Accounting',
        icon: 'layers',
        children: [
          { label: 'Journal entries', path: '/journal-entries' },
          { label: 'Trial balance', path: '/trial-balance' },
          { label: 'Chart of accounts', path: '/accounts' },
        ],
      },
    ],
  },
  {
    title: 'Master data',
    items: [
      {
        label: 'Catalog',
        icon: 'products',
        children: [
          { label: 'Products', path: '/products' },
          { label: 'Categories', path: '/product-categories' },
          { label: 'Taxes', path: '/tax-rates' },
          { label: 'Units', path: '/units' },
        ],
      },
      { label: 'Partners', icon: 'tag', path: '/partners' },
    ],
  },
  {
    title: 'Administration',
    items: [
      {
        label: 'HR',
        icon: 'customers',
        children: [
          { label: 'Employees', path: '/employees', roles: ['ADMIN', 'VIEWER'] },
          { label: 'Departments', path: '/departments' },
        ],
      },
      { label: 'Users', icon: 'shield', path: '/users', roles: ['ADMIN', 'VIEWER'] },
    ],
  },
];
