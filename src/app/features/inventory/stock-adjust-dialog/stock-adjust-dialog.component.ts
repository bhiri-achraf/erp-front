import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../../core/auth/api-error';
import { CatalogApi, Product } from '../../catalog/catalog.api';
import { StockLevel, StocksApi } from '../stocks.api';
import { Warehouse, WarehousesApi } from '../warehouses.api';

// No level = choose the product and the warehouse, a level = adjust that one.
@Component({
  selector: 'app-stock-adjust-dialog',
  imports: [DecimalPipe, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-adjust-dialog.component.html',
})
export class StockAdjustDialogComponent implements OnInit {
  private readonly api = inject(StocksApi);
  private readonly catalog = inject(CatalogApi);
  private readonly warehousesApi = inject(WarehousesApi);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly level = input.required<StockLevel | null>();
  readonly saved = output<StockLevel>();
  readonly closed = output<void>();

  // The user chooses Add or Remove and types a positive number: a phone's number
  // keyboard often has no minus. The sign is added in submit().
  protected readonly form = this.fb.group({
    productId: new FormControl<number | null>(null, Validators.required),
    warehouseId: new FormControl<number | null>(null, Validators.required),
    direction: this.fb.control<'add' | 'remove'>('add'),
    // numeric(15,3): 12 digits before the point, 3 after
    quantity: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0.001),
      Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
    ]),
    note: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
  });
  protected readonly products = signal<Product[]>([]);
  protected readonly tooMany = signal(false);
  protected readonly warehouses = signal<Warehouse[]>([]);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly changes = toSignal(this.form.valueChanges);
  // what will be on the shelf after saving, when we know what is there now
  protected readonly after = computed(() => {
    this.changes();
    const level = this.level();
    const quantity = this.form.controls.quantity;
    return level && quantity.valid ? level.quantityOnHand + this.signedQuantity() : null;
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const level = this.level();
    if (level) {
      this.form.patchValue({ productId: level.productId, warehouseId: level.warehouseId });
      return;
    }
    forkJoin({
      products: this.catalog.products({ page: 0, size: 100, sort: 'name,asc' }), // 100 = the backend's maximum
      warehouses: this.warehousesApi.findAll(),
    }).subscribe({
      next: ({ products, warehouses }) => {
        // a service has no stock
        this.products.set(products.items.filter((p) => p.type === 'GOODS' && p.active));
        this.tooMany.set(products.totalItems > products.items.length);
        const open = warehouses.filter((warehouse) => warehouse.active);
        this.warehouses.set(open);
        if (open.length === 1) {
          this.form.controls.warehouseId.setValue(open[0].id);
        }
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    const { productId, warehouseId, note } = this.form.getRawValue();
    if (this.form.invalid || productId === null || warehouseId === null) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    this.api
      .adjust({ productId, warehouseId, quantity: this.signedQuantity(), note: note.trim() })
      .subscribe({
        next: (level) => {
          this.saved.emit(level);
          this.close();
        },
        error: (err) => {
          this.saving.set(false);
          this.error.set(errorMessage(err));
        },
      });
  }

  private signedQuantity(): number {
    const { direction, quantity } = this.form.getRawValue();
    return direction === 'add' ? (quantity ?? 0) : -(quantity ?? 0);
  }
}
