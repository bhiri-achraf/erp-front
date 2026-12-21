import { Directive, TemplateRef, inject, input } from '@angular/core';
import { TableState } from './table-state';

// The content of one column, for every row:
//   <ng-template appCell="email" [appCellOf]="table" let-user>{{ user.email }}</ng-template>
// appCellOf is only there so that let-user gets the right type.
@Directive({ selector: 'ng-template[appCell]' })
export class CellDirective<T extends { id: number }> {
  readonly key = input.required<string>({ alias: 'appCell' });
  readonly of = input.required<TableState<T>>({ alias: 'appCellOf' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  static ngTemplateContextGuard<T extends { id: number }>(
    _directive: CellDirective<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}
