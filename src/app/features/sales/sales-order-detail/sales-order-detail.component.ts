import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { InvoiceDialogComponent } from '../../invoicing/invoice-dialog/invoice-dialog.component';
import { CustomerCredit, CustomerCreditApi } from '../customer-credit.api';
import { CustomerCreditComponent } from '../customer-credit/customer-credit.component';
import {
  SalesAction,
  SalesActionDialogComponent,
} from '../sales-action-dialog/sales-action-dialog.component';
import { SalesOrder, SalesOrdersApi, linesToInvoice } from '../sales-orders.api';
import { SalesStatusComponent } from '../sales-status.component';

@Component({
  selector: 'app-sales-order-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    CustomerCreditComponent,
    InvoiceDialogComponent,
    PageHeaderComponent,
    SalesActionDialogComponent,
    SalesStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales-order-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SalesOrderDetailComponent implements OnInit {
  private readonly api = inject(SalesOrdersApi);
  private readonly creditApi = inject(CustomerCreditApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly order = signal<SalesOrder | null>(null);
  protected readonly credit = signal<CustomerCredit | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  // the question that is open
  protected readonly asking = signal<SalesAction | null>(null);
  protected readonly invoicing = signal(false);

  // the same rules as SalesOrder.java: only to hide buttons, the backend checks again
  private readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly canEdit = computed(() => this.isAdmin() && this.order()?.status === 'DRAFT');
  protected readonly canCancel = computed(
    () => this.canEdit() || (this.isAdmin() && this.order()?.status === 'CONFIRMED'),
  );
  protected readonly canDeliver = computed(() => {
    const status = this.order()?.status;
    return this.isAdmin() && (status === 'CONFIRMED' || status === 'PARTIALLY_DELIVERED');
  });
  protected readonly canInvoice = computed(() => {
    const order = this.order();
    return this.isAdmin() && order !== null && linesToInvoice(order).length > 0;
  });

  ngOnInit(): void {
    this.load();
  }

  protected ask(action: SalesAction): void {
    this.notice.set(null);
    this.asking.set(action);
  }

  protected askInvoice(): void {
    this.notice.set(null);
    this.invoicing.set(true);
  }

  protected saved(order: SalesOrder): void {
    this.order.set(order);
    this.notice.set(
      `${order.number} is ${order.status === 'CONFIRMED' ? 'confirmed' : 'cancelled'}.`,
    );
  }

  // someone else may have changed the order while the question was open: show it as it is now
  protected closed(): void {
    this.asking.set(null);
    this.invoicing.set(false);
    this.load();
  }

  private load(): void {
    this.api.findOne(this.id()).subscribe({
      next: (order) => {
        this.order.set(order);
        if (order.status === 'DRAFT') {
          this.loadCredit(order.customerId);
        }
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  // only extra information: without it the page still works, and the backend checks the limit
  private loadCredit(customerId: number): void {
    this.creditApi.findOne(customerId).subscribe({
      next: (credit) => this.credit.set(credit),
      error: () => this.credit.set(null),
    });
  }
}
