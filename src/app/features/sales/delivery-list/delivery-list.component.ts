import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { DeliverySummary, DeliveriesApi } from '../deliveries.api';

@Component({
  selector: 'app-delivery-list',
  imports: [DatePipe, RouterLink, PageHeaderComponent, DataTableComponent, CellDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delivery-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class DeliveryListComponent {
  private readonly api = inject(DeliveriesApi);

  protected readonly table = new TableState<DeliverySummary>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in DeliveryService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'orderNumber', label: 'Order', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'deliveryDate', label: 'Delivered on', sortable: true, class: 'max-sm:hidden' },
    { key: 'warehouseName', label: 'Warehouse', class: 'max-md:hidden' },
    { key: 'createdBy', label: 'By', class: 'max-lg:hidden' },
  ];
}
