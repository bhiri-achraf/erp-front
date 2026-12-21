import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';

@Component({
  selector: 'app-invoice-list',
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-page-header
    title="Invoices"
    description="Customer invoices and supplier bills."
  />`,
})
export class InvoiceListComponent {}
