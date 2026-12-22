import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { map, tap } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn, toPage } from '../../../shared/table/table.models';
import { CatalogApi, Category } from '../catalog.api';
import { CategoryDialogComponent } from '../category-dialog/category-dialog.component';

@Component({
  selector: 'app-product-category-list',
  imports: [
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    CategoryDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-category-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class ProductCategoryListComponent {
  private readonly api = inject(CatalogApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);
  protected readonly creating = signal(false);

  protected readonly all = signal<Category[]>([]); // every page of the table, for the window

  protected readonly table = new TableState<Category>((query) =>
    this.api.categories().pipe(
      tap((categories) => this.all.set(categories)),
      map((categories) => toPage(categories, query)),
    ),
  );

  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'path', label: 'Full path' },
  ];

  protected open(): void {
    this.notice.set(null);
    this.creating.set(true);
  }

  protected saved(name: string): void {
    this.notice.set(`${name} is saved.`);
    this.table.reload();
  }
}
