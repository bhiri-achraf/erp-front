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
import { METHOD_LABELS } from '../customer-payments.api';
import { CustomerRefund, CustomerRefundsApi } from '../customer-refunds.api';
import { RefundCancelDialogComponent } from '../refund-cancel-dialog/refund-cancel-dialog.component';

@Component({
  selector: 'app-refund-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent, RefundCancelDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class RefundDetailComponent implements OnInit {
  private readonly api = inject(CustomerRefundsApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly methods = METHOD_LABELS;
  protected readonly refund = signal<CustomerRefund | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  protected readonly cancelling = signal(false); // the question is open
  protected readonly canCancel = computed(
    () => this.auth.roles().includes('ADMIN') && this.refund()?.cancelledAt === null,
  );

  ngOnInit(): void {
    this.load();
  }

  protected askCancel(): void {
    this.notice.set(null);
    this.cancelling.set(true);
  }

  protected cancelled(refund: CustomerRefund): void {
    this.refund.set(refund); // the page now says when it was cancelled
  }

  // someone else may have cancelled it while the question was open: show it as it is now
  protected closed(): void {
    this.cancelling.set(false);
    this.load();
  }

  private load(): void {
    this.api.findOne(this.id()).subscribe({
      next: (refund) => this.refund.set(refund),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
