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
import { Delivery, DeliveriesApi } from '../deliveries.api';

// Read only: a delivery never changes. A wrong count is corrected with a stock adjustment.
@Component({
  selector: 'app-delivery-detail',
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delivery-detail.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class DeliveryDetailComponent implements OnInit {
  private readonly api = inject(DeliveriesApi);

  // :id of the address
  readonly id = input.required({ transform: numberAttribute });

  protected readonly delivery = signal<Delivery | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly notice: string | null =
    inject(Router).currentNavigation()?.extras.state?.['notice'] ?? null;

  ngOnInit(): void {
    this.api.findOne(this.id()).subscribe({
      next: (delivery) => this.delivery.set(delivery),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
