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
import { InvoiceStatusComponent } from '../../invoicing/invoice-status.component';
import { SupplierBill, SupplierBillsApi } from '../supplier-bills.api';
import { SupplierBillCancelDialogComponent } from '../supplier-bill-cancel-dialog/supplier-bill-cancel-dialog.component';

@Component({
  selector: 'app-supplier-bill-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    InvoiceStatusComponent,
    SupplierBillCancelDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplier-bill-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class SupplierBillDetailComponent implements OnInit {
  private readonly api = inject(SupplierBillsApi);
  private readonly auth = inject(AuthService);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly bill = signal<SupplierBill | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null,
  );
  protected readonly cancelling = signal(false); // the question is open

  // the same rules as SupplierBill.java: only to hide buttons, the backend checks again
  private readonly canChange = computed(
    () => this.auth.roles().includes('ADMIN') && this.bill()?.cancelledAt === null,
  );
  protected readonly canPay = computed(() => this.canChange() && this.bill()!.remaining > 0);
  protected readonly canCancel = computed(() => this.canChange() && this.bill()!.amountPaid === 0);

  ngOnInit(): void {
    this.load();
  }

  protected askCancel(): void {
    this.notice.set(null);
    this.cancelling.set(true);
  }

  protected cancelled(bill: SupplierBill): void {
    this.bill.set(bill); // the page now says when it was cancelled
  }

  // someone else may have cancelled it while the question was open: show it as it is now
  protected closed(): void {
    this.cancelling.set(false);
    this.load();
  }

  private load(): void {
    this.api.findOne(this.id()).subscribe({
      next: (bill) => this.bill.set(bill),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
