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
import {
  OrderAction,
  OrderActionDialogComponent,
} from '../order-action-dialog/order-action-dialog.component';
import { PurchaseOrder, PurchaseOrdersApi, linesToBill } from '../purchase-orders.api';
import { PurchaseStatusComponent } from '../purchase-status.component';

@Component({
  selector: 'app-purchase-order-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    OrderActionDialogComponent,
    PurchaseStatusComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-order-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PurchaseOrderDetailComponent implements OnInit {
  private readonly api = inject(PurchaseOrdersApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly order = signal<PurchaseOrder | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  // the question that is open
  protected readonly asking = signal<OrderAction | null>(null);

  // the same rules as PurchaseOrder.java: only to hide buttons, the backend checks again
  private readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly canEdit = computed(() => this.isAdmin() && this.order()?.status === 'DRAFT');
  protected readonly canCancel = computed(
    () => this.canEdit() || (this.isAdmin() && this.order()?.status === 'CONFIRMED'),
  );
  protected readonly canReceive = computed(() => {
    const status = this.order()?.status;
    return this.isAdmin() && (status === 'CONFIRMED' || status === 'PARTIALLY_RECEIVED');
  });
  // goods arrived, and the supplier's bill for them is not entered yet
  protected readonly canBill = computed(() => {
    const order = this.order();
    return this.isAdmin() && order !== null && linesToBill(order).length > 0;
  });

  ngOnInit(): void {
    this.load();
  }

  protected ask(action: OrderAction): void {
    this.notice.set(null);
    this.asking.set(action);
  }

  protected saved(order: PurchaseOrder): void {
    this.order.set(order);
    this.notice.set(
      `${order.number} is ${order.status === 'CONFIRMED' ? 'confirmed' : 'cancelled'}.`,
    );
  }

  // someone else may have changed the order while the question was open: show it as it is now
  protected closed(): void {
    this.asking.set(null);
    this.load();
  }

  private load(): void {
    this.api.findOne(this.id()).subscribe({
      next: (order) => this.order.set(order),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
