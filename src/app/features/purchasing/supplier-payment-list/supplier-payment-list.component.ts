import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { METHOD_LABELS } from '../../invoicing/customer-payments.api';
import { SupplierPaymentSummary, SupplierPaymentsApi } from '../supplier-payments.api';

@Component({
  selector: 'app-supplier-payment-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-payment-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SupplierPaymentListComponent {
  private readonly api = inject(SupplierPaymentsApi);
  private readonly auth = inject(AuthService);

  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly methods = METHOD_LABELS;
  protected readonly table = new TableState<SupplierPaymentSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in SupplierPaymentService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'supplierName', label: 'Supplier', sortable: true, class: 'max-sm:hidden' },
    { key: 'paymentDate', label: 'Paid on', sortable: true, class: 'max-sm:hidden' },
    { key: 'method', label: 'Method', sortable: true, class: 'max-md:hidden' },
    { key: 'amount', label: 'Amount', sortable: true },
  ];
}
