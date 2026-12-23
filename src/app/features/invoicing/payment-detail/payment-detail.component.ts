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
import { CustomerPayment, CustomerPaymentsApi, METHOD_LABELS } from '../customer-payments.api';
import { PaymentCancelDialogComponent } from '../payment-cancel-dialog/payment-cancel-dialog.component';

@Component({
  selector: 'app-payment-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent, PaymentCancelDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payment-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PaymentDetailComponent implements OnInit {
  private readonly api = inject(CustomerPaymentsApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly methods = METHOD_LABELS;
  protected readonly payment = signal<CustomerPayment | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  protected readonly cancelling = signal(false); // the question is open
  protected readonly canCancel = computed(
    () => this.auth.roles().includes('ADMIN') && this.payment()?.cancelledAt === null,
  );

  ngOnInit(): void {
    this.load();
  }

  protected askCancel(): void {
    this.notice.set(null);
    this.cancelling.set(true);
  }

  protected cancelled(payment: CustomerPayment): void {
    this.payment.set(payment); // the page now says when it was cancelled
  }

  // someone else may have cancelled it while the question was open: show it as it is now
  protected closed(): void {
    this.cancelling.set(false);
    this.load();
  }

  private load(): void {
    this.api.findOne(this.id()).subscribe({
      next: (payment) => this.payment.set(payment),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
