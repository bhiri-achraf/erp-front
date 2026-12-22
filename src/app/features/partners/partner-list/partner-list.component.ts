import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CellDirective } from '../../../shared/table/cell.directive';
import { DataTableComponent } from '../../../shared/table/data-table.component';
import { TableState } from '../../../shared/table/table-state';
import { TableColumn } from '../../../shared/table/table.models';
import { PartnerDialogComponent } from '../partner-dialog/partner-dialog.component';
import { Partner, PartnersApi } from '../partners.api';

@Component({
  selector: 'app-partner-list',
  imports: [
    DecimalPipe,
    PageHeaderComponent,
    IconComponent,
    DataTableComponent,
    CellDirective,
    PartnerDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './partner-list.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PartnerListComponent {
  private readonly api = inject(PartnersApi);
  private readonly auth = inject(AuthService);

  // everyone can read; the backend lets only an admin create and edit
  protected readonly isAdmin = computed(() => this.auth.roles().includes('ADMIN'));
  protected readonly notice = signal<string | null>(null);

  // null = the window is closed, 'new' = create, a partner = edit it
  protected readonly editing = signal<Partner | 'new' | null>(null);

  protected readonly table = new TableState<Partner>((query) => this.api.findAll(query));

  // sortable: only the names listed in SORTABLE in PartnerService.java
  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'code', label: 'Code', sortable: true, class: 'max-sm:hidden' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'city', label: 'City', sortable: true, class: 'max-md:hidden' },
    { key: 'paymentTermsDays', label: 'Payment terms', class: 'max-lg:hidden' },
    { key: 'creditLimit', label: 'Credit limit', class: 'max-lg:hidden' },
    ...(this.isAdmin() ? [{ key: 'actions', label: 'Actions' }] : []),
  ]);

  protected open(what: Partner | 'new'): void {
    this.notice.set(null);
    this.editing.set(what);
  }

  protected saved(partner: Partner): void {
    this.notice.set(`${partner.name} is saved.`);
    this.table.reload();
  }
}
