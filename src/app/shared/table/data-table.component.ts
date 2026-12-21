import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
} from '@angular/core';
import { IconComponent, IconName } from '../icon/icon.component';
import { CellDirective } from './cell.directive';
import { TableState } from './table-state';
import { TableColumn } from './table.models';

// The table of every list page: loading, error, empty, sort and pages.
// The page only gives the columns and one <ng-template appCell="..."> per column.
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet, IconComponent],
  templateUrl: './data-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTableComponent<T extends { id: number }> {
  readonly state = input.required<TableState<T>>();
  readonly columns = input.required<TableColumn[]>();
  readonly emptyText = input('Nothing here yet.');

  protected readonly sizes = [10, 20, 50];
  private readonly cells = contentChildren(CellDirective<T>);
  protected readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.key(), cell.template])),
  );

  protected sortIcon(key: string): IconName {
    const sort = this.state().sort();
    return sort?.key !== key ? 'arrows-up-down' : sort.dir === 'asc' ? 'arrow-up' : 'arrow-down';
  }

  protected ariaSort(column: TableColumn): string | null {
    const sort = this.state().sort();
    if (!column.sortable) {
      return null;
    }
    return sort?.key !== column.key ? 'none' : sort.dir === 'asc' ? 'ascending' : 'descending';
  }
}
