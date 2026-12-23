import { DecimalPipe, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { errorMessage } from '../../../core/auth/api-error';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { allPages } from '../../../shared/table/all-pages';
import { CatalogApi, Product } from '../../catalog/catalog.api';
import { Warehouse, WarehousesApi } from '../../inventory/warehouses.api';
import { Partner, PartnersApi } from '../../partners/partners.api';
import { PurchaseOrder, PurchaseOrderRequest, PurchaseOrdersApi } from '../purchase-orders.api';
import { LineInput, lineTotals, orderTotals } from '../../../shared/order-totals';

const MAX_LINES = 100; // like PurchaseOrderRequest in the backend

// /purchase-orders/new = a new order, /purchase-orders/12/edit = change the draft 12
@Component({
  selector: 'app-purchase-order-form',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, PageHeaderComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-order-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class PurchaseOrderFormComponent implements OnInit {
  private readonly api = inject(PurchaseOrdersApi);
  private readonly partnersApi = inject(PartnersApi);
  private readonly warehousesApi = inject(WarehousesApi);
  private readonly catalog = inject(CatalogApi);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // :id of the address, undefined for a new order
  readonly id = input<string>();

  protected readonly form = this.fb.group(
    {
      supplierId: new FormControl<number | null>(null, Validators.required),
      warehouseId: new FormControl<number | null>(null, Validators.required),
      orderDate: [formatDate(new Date(), 'yyyy-MM-dd', 'en-US'), Validators.required],
      expectedDate: [''],
      notes: ['', Validators.maxLength(2000)],
      lines: this.fb.array([this.newLine()]),
    },
    { validators: expectedAfterOrder },
  );
  protected readonly lines = this.form.controls.lines;
  protected readonly maxLines = MAX_LINES;

  protected readonly suppliers = signal<Partner[]>([]);
  protected readonly warehouses = signal<Warehouse[]>([]);
  protected readonly products = signal<Product[]>([]);
  protected readonly draft = signal<PurchaseOrder | null>(null); // the order we edit
  protected readonly ready = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly title = computed(() => {
    const draft = this.draft();
    return draft ? `Edit ${draft.number}` : this.id() ? 'Edit order' : 'New purchase order';
  });
  protected readonly backLink = computed(() =>
    this.id() ? `/purchase-orders/${this.id()}` : '/purchase-orders',
  );

  private readonly changes = toSignal(this.form.valueChanges);
  // one entry per line, null while a line is not complete
  private readonly inputs = computed(() => {
    this.changes();
    const rates = new Map(this.products().map((product) => [product.id, product.taxRate]));
    return this.lines.controls.map((line): LineInput | null => {
      const { productId, quantity, unitPrice } = line.getRawValue();
      const taxRate = rates.get(productId ?? -1);
      return line.valid && taxRate !== undefined && quantity !== null && unitPrice !== null
        ? { quantity, unitPrice, taxRate }
        : null;
    });
  });
  protected readonly subtotals = computed(() =>
    this.inputs().map((line) => (line ? lineTotals(line).subtotal : null)),
  );
  protected readonly totals = computed(() =>
    orderTotals(this.inputs().filter((line) => line !== null)),
  );

  ngOnInit(): void {
    const id = this.id();
    forkJoin({
      partners: allPages((query) => this.partnersApi.findAll(query), 'name,asc'),
      warehouses: this.warehousesApi.findAll(),
      products: allPages((query) => this.catalog.products(query), 'name,asc'),
      draft: id ? this.api.findOne(Number(id)) : of(null),
    }).subscribe({
      next: ({ partners, warehouses, products, draft }) => {
        if (draft && draft.status !== 'DRAFT') {
          this.loadError.set(`${draft.number} is not a draft any more, so you can't edit it.`);
          return;
        }
        // What we can order now, plus what the draft already has: a supplier or a
        // product may be closed since then, and the backend says it when we save.
        const used = new Set(draft?.lines.map((line) => line.productId));
        this.suppliers.set(
          partners.filter((p) => (p.supplier && p.active) || p.id === draft?.supplierId),
        );
        this.warehouses.set(warehouses.filter((w) => w.active || w.id === draft?.warehouseId));
        this.products.set(products.filter((p) => p.active || used.has(p.id)));
        if (draft) {
          this.fill(draft);
        } else if (this.warehouses().length === 1) {
          this.form.controls.warehouseId.setValue(this.warehouses()[0].id);
        }
        this.ready.set(true);
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  protected addLine(): void {
    this.lines.push(this.newLine());
  }

  protected removeLine(index: number): void {
    this.lines.removeAt(index);
  }

  // a new product brings its own purchase price; the user can still change it
  protected productChosen(index: number): void {
    const { productId, unitPrice } = this.lines.at(index).controls;
    const product = this.products().find((p) => p.id === productId.value);
    if (product) {
      unitPrice.setValue(product.purchasePrice);
    }
  }

  protected invalid(name: 'supplierId' | 'warehouseId' | 'orderDate' | 'notes'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected lineInvalid(index: number, name: 'productId' | 'quantity' | 'unitPrice'): boolean {
    const control = this.lines.at(index).controls[name];
    return control.invalid && control.touched;
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    const { supplierId, warehouseId, orderDate, expectedDate, notes, lines } =
      this.form.getRawValue();
    if (this.form.invalid || supplierId === null || warehouseId === null) {
      this.form.markAllAsTouched();
      return;
    }
    const request: PurchaseOrderRequest = {
      supplierId,
      warehouseId,
      orderDate,
      expectedDate: expectedDate || null,
      notes: notes.trim() || null,
      // the form is valid, so no line has an empty field
      lines: lines.map((line) => ({
        productId: line.productId!,
        quantity: line.quantity!,
        unitPrice: line.unitPrice!,
      })),
    };
    this.saving.set(true);
    this.error.set(null);

    const draft = this.draft();
    const call = draft
      ? this.api.update(draft.id, request, draft.lockVersion)
      : this.api.create(request);
    call.subscribe({
      next: (order) =>
        this.router.navigate(['/purchase-orders', order.id], {
          state: { notice: `${order.number} is saved${draft ? '' : ' as a draft'}.` },
        }),
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }

  private fill(draft: PurchaseOrder): void {
    this.draft.set(draft);
    this.lines.clear();
    for (const { productId, quantity, unitPrice } of draft.lines) {
      const line = this.newLine();
      line.setValue({ productId, quantity, unitPrice });
      this.lines.push(line);
    }
    this.form.patchValue({
      supplierId: draft.supplierId,
      warehouseId: draft.warehouseId,
      orderDate: draft.orderDate,
      expectedDate: draft.expectedDate ?? '',
      notes: draft.notes ?? '',
    });
  }

  private newLine() {
    // numeric(15,3): 12 digits before the point, 3 after
    const decimal = Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/);
    return this.fb.group({
      productId: new FormControl<number | null>(null, Validators.required),
      quantity: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(0.001),
        decimal,
      ]),
      unitPrice: new FormControl<number | null>(null, [Validators.required, decimal]),
    });
  }
}

// dates are 2026-12-22, so comparing the texts compares the days
function expectedAfterOrder(form: AbstractControl): ValidationErrors | null {
  const { orderDate, expectedDate } = form.value;
  return orderDate && expectedDate && expectedDate < orderDate ? { expectedTooEarly: true } : null;
}
