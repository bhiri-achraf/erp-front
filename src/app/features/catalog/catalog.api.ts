import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Page, PageQuery, toParams } from '../../shared/table/table.models';

// The same shapes as the DTOs of units, taxrate and product in the backend

export interface Unit {
  id: number;
  code: string;
  name: string;
  allowsDecimal: boolean;
}

export interface TaxRateRequest {
  code: string;
  name: string;
  rate: number;
}

export interface TaxRate extends TaxRateRequest {
  id: number;
  active: boolean;
}

export interface CategoryRequest {
  name: string;
  parentId: number | null;
}

export interface Category extends CategoryRequest {
  id: number;
  path: string; // "Computers / Laptops": made here, the backend sends only parentId
}

export type ProductType = 'GOODS' | 'SERVICE';

export interface ProductRequest {
  sku: string;
  name: string;
  description: string | null;
  type: ProductType;
  categoryId: number | null;
  uomId: number;
  taxRateId: number;
  salePrice: number;
  purchasePrice: number;
  reorderLevel: number;
}

export interface Product extends ProductRequest {
  id: number;
  categoryName: string | null;
  uomCode: string;
  taxRate: number;
  averageCost: number;
  active: boolean;
  lockVersion: number;
}

// UpdateProduct in the backend. lockVersion is the version we read: if someone
// saved the product after that, the backend refuses our change (409).
export interface ProductUpdate {
  product: ProductRequest;
  active: boolean;
  lockVersion: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient);

  units(): Observable<Unit[]> {
    return this.http.get<Unit[]>('/api/units');
  }

  taxRates(): Observable<TaxRate[]> {
    return this.http.get<TaxRate[]>('/api/tax-rates');
  }

  createTaxRate(request: TaxRateRequest): Observable<TaxRate> {
    return this.http.post<TaxRate>('/api/tax-rates', request);
  }

  // sorted by path, so a category comes just before the ones inside it
  categories(): Observable<Category[]> {
    return this.http.get<Omit<Category, 'path'>[]>('/api/product-categories').pipe(map(withPaths));
  }

  createCategory(request: CategoryRequest): Observable<CategoryRequest> {
    return this.http.post<CategoryRequest>('/api/product-categories', request);
  }

  products(query: PageQuery): Observable<Page<Product>> {
    return this.http.get<Page<Product>>('/api/products', { params: toParams(query) });
  }

  createProduct(request: ProductRequest): Observable<Product> {
    return this.http.post<Product>('/api/products', request);
  }

  updateProduct(id: number, request: ProductUpdate): Observable<Product> {
    return this.http.put<Product>(`/api/products/${id}`, request);
  }
}

function withPaths(categories: Omit<Category, 'path'>[]): Category[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  return categories
    .map((category) => {
      const names = [category.name];
      let parent = byId.get(category.parentId ?? -1);
      while (parent) {
        names.unshift(parent.name);
        parent = byId.get(parent.parentId ?? -1);
      }
      return { ...category, path: names.join(' / ') };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}
