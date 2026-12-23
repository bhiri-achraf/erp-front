import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { PurchaseOrderSummary, PurchaseOrdersApi } from '../purchase-orders.api';
import { PurchaseStatusComponent } from '../purchase-status.component';

@Component({
  selector: 'app-purchase-order-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    PurchaseStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-order-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PurchaseOrderListComponent {
  private readonly api = inject(PurchaseOrdersApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));

  protected readonly table = new TableState<PurchaseOrderSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in PurchaseOrderService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'supplierName', label: 'Supplier', sortable: true, class: 'max-sm:hidden' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'orderDate', label: 'Order date', sortable: true, class: 'max-md:hidden' },
    { key: 'expectedDate', label: 'Expected', class: 'max-lg:hidden' },
    { key: 'total', label: 'Total', sortable: true, class: 'max-sm:hidden' },
  ];
}
