import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn, toPage } from '../../../shared/table/table.models';
import { CatalogApi, TaxRate } from '../catalog.api';
import { TaxRateDialogComponent } from '../tax-rate-dialog/tax-rate-dialog.component';

@Component({
  selector: 'app-tax-rate-list',
  imports: [
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    TaxRateDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tax-rate-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class TaxRateListComponent {
  private readonly api = inject(CatalogApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);
  protected readonly creating = signal(false);

  protected readonly table = new TableState<TaxRate>((query) =>
    this.api.taxRates().pipe(map((taxes) => toPage(taxes, query))),
  );

  protected readonly columns: TableColumn[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name', class: 'max-sm:hidden' },
    { key: 'rate', label: 'Rate' },
    { key: 'active', label: 'Status' },
  ];

  protected open(): void {
    this.notice.set(null);
    this.creating.set(true);
  }

  protected saved(tax: TaxRate): void {
    this.notice.set(`${tax.name} is saved.`);
    this.table.reload();
  }
}
