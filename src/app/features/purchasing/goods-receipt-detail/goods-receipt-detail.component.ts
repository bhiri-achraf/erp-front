import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { GoodsReceipt, GoodsReceiptsApi } from '../goods-receipts.api';

// Read only: a receipt never changes. A wrong count is corrected with a stock adjustment.
@Component({
  selector: 'app-goods-receipt-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './goods-receipt-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class GoodsReceiptDetailComponent implements OnInit {
  private readonly api = inject(GoodsReceiptsApi);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly receipt = signal<GoodsReceipt | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (receipt) => this.receipt.set(receipt),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
