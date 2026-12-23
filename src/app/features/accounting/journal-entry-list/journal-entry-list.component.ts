import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { JournalEntriesApi, JournalEntrySummary } from '../journal-entries.api';

@Component({
  selector: 'app-journal-entry-list',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    PageHeaderComponent,
    DataTableComponent,
    CellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journal-entry-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class JournalEntryListComponent {
  private readonly api = inject(JournalEntriesApi);
  private readonly auth = inject(AuthService);

  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly table = new TableState<JournalEntrySummary>((query) =>
    this.api.findAll(query),
  );

  // sortable: only the names listed in SORTABLE in JournalEntryService.java
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'entryDate', label: 'Date', sortable: true, class: 'max-sm:hidden' },
    { key: 'description', label: 'Description', sortable: true, class: 'max-sm:hidden' },
    { key: 'total', label: 'Total', sortable: true },
  ];
}
