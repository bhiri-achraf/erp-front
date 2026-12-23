import { DatePipe, DecimalPipe, formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { errorMessage } from '../../core/auth/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { AttentionCardComponent, AttentionRow } from './attention-card.component';
import { DashboardApi, MoneyOverview, WorkOverview } from './dashboard.api';
import { dueText } from './due-text';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, AttentionCardComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(DashboardApi);

  // the demo account sees the money too
  protected readonly seesMoney = inject(AuthService)
    .roles()
    .some((role) => role === 'ADMIN' || role === 'VIEWER');
  protected readonly money = signal<MoneyOverview | null>(null);
  protected readonly work = signal<WorkOverview | null>(null);
  protected readonly moneyError = signal<string | null>(null);
  protected readonly workError = signal<string | null>(null);

  protected readonly thisMonth = new Date();
  // from the 1st: the 31st of March minus one month would be the 3rd of March
  protected readonly lastMonth = new Date(
    this.thisMonth.getFullYear(),
    this.thisMonth.getMonth() - 1,
    1,
  );

  protected readonly lateInvoices = computed<AttentionRow[]>(() =>
    (this.money()?.oldestLateInvoices ?? []).map((invoice) => ({
      id: invoice.id,
      title: invoice.customerName,
      detail: `${invoice.number} · ${dueText(invoice.dueDate)}`,
      value: amount(invoice.remaining),
      urgent: true,
      link: ['/invoices', invoice.id],
    })),
  );
  protected readonly bills = computed<AttentionRow[]>(() =>
    (this.money()?.nextBills ?? []).map((bill) => ({
      id: bill.id,
      title: bill.supplierName,
      detail: `${bill.number} · ${dueText(bill.dueDate)}`,
      value: amount(bill.remaining),
      urgent: bill.overdue,
      link: ['/supplier-bills', bill.id],
    })),
  );
  protected readonly orders = computed<AttentionRow[]>(() =>
    (this.work()?.nextOrders ?? []).map((order) => {
      const due = order.expectedDate ? dueText(order.expectedDate) : 'no date';
      return {
        id: order.id,
        title: order.customerName,
        detail: `${order.number} · ${due}`,
        value: order.status === 'PARTIALLY_DELIVERED' ? 'Partly delivered' : 'Not started',
        urgent: due.endsWith('late'),
        link: ['/sales-orders', order.id],
      };
    }),
  );
  protected readonly lowStock = computed<AttentionRow[]>(() =>
    (this.work()?.lowestStock ?? []).map((product) => ({
      id: product.productId,
      title: product.name,
      detail: `${product.sku} · reorder at ${quantity(product.reorderLevel)}`,
      value: `${quantity(product.available)} left`,
      urgent: product.available <= 0,
    })),
  );

  ngOnInit(): void {
    this.api.work().subscribe({
      next: (work) => this.work.set(work),
      error: (err) => this.workError.set(errorMessage(err)),
    });
    if (this.seesMoney) {
      this.api.money().subscribe({
        next: (money) => this.money.set(money),
        error: (err) => this.moneyError.set(errorMessage(err)),
      });
    }
  }

  protected amount = amount;
}

function amount(value: number): string {
  return formatNumber(value, 'en-US', '1.3-3');
}

// 5 and not 5.000
function quantity(value: number): string {
  return formatNumber(value, 'en-US', '1.0-3');
}
