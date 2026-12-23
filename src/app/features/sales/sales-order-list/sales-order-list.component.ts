import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { ListFiltersComponent, textParam } from '../../../shared/table/list-filters.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { SalesOrderFilters, SalesOrderSummary, SalesOrdersApi } from '../sales-orders.api';
import { STATUS_CHOICES, SalesStatusComponent } from '../sales-status.component';

@Component({
  selector: 'app-sales-order-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    ListFiltersComponent,
    CellDirective,
    SalesStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales-order-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SalesOrderListComponent {
  private readonly api = inject(SalesOrdersApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));

  // ?search=client&status=DRAFT in the address
  readonly search = input('', { transform: textParam });
  // someone can write anything in the address: we only keep what we know
  readonly status = input('', {
    transform: (value: string | undefined) =>
      STATUS_CHOICES.find((choice) => choice.value === value)?.value ?? '',
  });
  protected readonly statuses = STATUS_CHOICES;

  protected readonly table = new TableState<SalesOrderSummary, SalesOrderFilters>(
    (query) => this.api.findAll(query),
    () => ({ search: this.search(), status: this.status() }),
  );

  // sortable: only the names listed in SORTABLE in SalesOrderService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'orderDate', label: 'Order date', sortable: true, class: 'max-md:hidden' },
    { key: 'expectedDate', label: 'Expected', class: 'max-lg:hidden' },
    { key: 'total', label: 'Total', sortable: true, class: 'max-sm:hidden' },
  ];
}
