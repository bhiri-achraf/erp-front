import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';

@Component({
  selector: 'app-purchase-order-list',
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-page-header
    title="Purchase orders"
    description="What we order from suppliers."
  />`,
})
export class PurchaseOrderListComponent {}
