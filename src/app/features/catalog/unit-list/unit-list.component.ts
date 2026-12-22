import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { map } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn, toPage } from '../../../shared/table/table.models';
import { CatalogApi, Unit } from '../catalog.api';

// Read only: the units come from the migration V4
@Component({
  selector: 'app-unit-list',
  imports: [PageHeaderComponent, DataTableComponent, CellDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header title="Units" description="How products are counted. This list is fixed." />

    <app-data-table [state]="table" [columns]="columns" emptyText="No units.">
      <ng-template appCell="code" [appCellOf]="table" let-unit>
        <span class="font-mono text-xs text-stone-600">{{ unit.code }}</span>
      </ng-template>
      <ng-template appCell="name" [appCellOf]="table" let-unit>
        <span class="font-medium text-stone-900">{{ unit.name }}</span>
      </ng-template>
      <ng-template appCell="allowsDecimal" [appCellOf]="table" let-unit>{{
        unit.allowsDecimal ? 'Decimals, like 1.5' : 'Whole numbers'
      }}</ng-template>
    </app-data-table>
  `,
  host: { class: 'flex flex-col gap-6' },
})
export class UnitListComponent {
  private readonly api = inject(CatalogApi);

  protected readonly table = new TableState<Unit>((query) =>
    this.api.units().pipe(map((units) => toPage(units, query))),
  );

  protected readonly columns: TableColumn[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'allowsDecimal', label: 'Quantity' },
  ];
}
