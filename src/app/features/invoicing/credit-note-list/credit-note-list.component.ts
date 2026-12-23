import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { CreditNoteSummary, CreditNotesApi } from '../credit-notes.api';

@Component({
  selector: 'app-credit-note-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './credit-note-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class CreditNoteListComponent {
  private readonly api = inject(CreditNotesApi);

  protected readonly table = new TableState<CreditNoteSummary>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in CreditNoteService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'invoiceNumber', label: 'Invoice', sortable: true, class: 'max-sm:hidden' },
    { key: 'customerName', label: 'Customer', sortable: true, class: 'max-sm:hidden' },
    { key: 'issueDate', label: 'Date', sortable: true, class: 'max-md:hidden' },
    { key: 'reason', label: 'Reason', class: 'max-lg:hidden' },
    { key: 'total', label: 'Total', sortable: true },
  ];
}
