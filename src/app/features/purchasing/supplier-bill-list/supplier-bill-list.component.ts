import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { InvoiceStatusComponent } from '../../invoicing/invoice-status.component';
import { SupplierBillSummary, SupplierBillsApi } from '../supplier-bills.api';

@Component({
  selector: 'app-supplier-bill-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
    InvoiceStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-bill-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SupplierBillListComponent {
  private readonly api = inject(SupplierBillsApi);
  private readonly auth = inject(AuthService);

  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly table = new TableState<SupplierBillSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in SupplierBillService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'supplierName', label: 'Supplier', sortable: true, class: 'max-sm:hidden' },
    { key: 'supplierReference', label: 'Their number', sortable: true, class: 'max-md:hidden' },
    { key: 'orderNumber', label: 'Order', sortable: true, class: 'max-lg:hidden' },
    { key: 'billDate', label: 'Bill date', sortable: true, class: 'max-lg:hidden' },
    { key: 'dueDate', label: 'Pay before', sortable: true, class: 'max-sm:hidden' },
    { key: 'total', label: 'Total', sortable: true },
    { key: 'status', label: 'Status', class: 'max-sm:hidden' },
  ];
}
