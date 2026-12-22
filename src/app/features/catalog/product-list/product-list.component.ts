import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { CatalogApi, Product } from '../catalog.api';
import { ProductDialogComponent } from '../product-dialog/product-dialog.component';

@Component({
  selector: 'app-product-list',
  imports: [
    DecimalPipe,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    ProductDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class ProductListComponent {
  private readonly api = inject(CatalogApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create and edit
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, a product = edit it
  protected readonly editing = signal<Product | 'new' | null>(null);

  protected readonly table = new TableState<Product>((query) => this.api.products(query));

  // sortable: only the names listed in SORTABLE in ProductService.java
  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'sku', label: 'SKU', sortable: true, class: 'max-sm:hidden' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'categoryName', label: 'Category', class: 'max-lg:hidden' },
    { key: 'salePrice', label: 'Sale price', sortable: true },
    { key: 'taxRate', label: 'Tax', class: 'max-md:hidden' },
    { key: 'active', label: 'Status', class: 'max-sm:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  protected open(what: Product | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  // always ask for the list again: if someone else changed the product,
  // the next Edit must start from their version
  protected closed(): void {
    this.editing.set(null);
    this.table.reload();
  }
}
