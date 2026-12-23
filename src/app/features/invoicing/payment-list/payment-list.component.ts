import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import {
  CustomerPaymentSummary,
  CustomerPaymentsApi,
  METHOD_LABELS,
} from '../customer-payments.api';

@Component({
  selector: 'app-payment-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payment-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PaymentListComponent {
  private readonly api = inject(CustomerPaymentsApi);
  private readonly auth = inject(AuthService);

  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly methods = METHOD_LABELS;
  protected readonly table = new TableState<CustomerPaymentSummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in CustomerPaymentService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'paymentDate', label: 'Paid on', sortable: true, class: 'max-sm:hidden' },
    { key: 'method', label: 'Method', sortable: true, class: 'max-md:hidden' },
    { key: 'amount', label: 'Amount', sortable: true },
  ];
}
