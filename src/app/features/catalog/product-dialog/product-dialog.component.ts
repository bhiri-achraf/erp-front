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
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../../core/auth/api-error';
import {
  CatalogApi,
  Category,
  Product,
  ProductRequest,
  ProductType,
  TaxRate,
  Unit,
} from '../catalog.api';

// 12 digits and 3 decimals at most, like @Digits in the backend
const amount = (start: number | null) =>
  new FormControl<number | null>(start, [
    Validators.required,
    Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
  ]);

// One window for both: no product = create, a product = edit.
@Component({
  selector: 'app-product-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-dialog.component.html',
})
export class ProductDialogComponent implements OnInit {
  private readonly api = inject(CatalogApi);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly product = input.required<Product | null>();
  readonly saved = output<Product>();
  readonly closed = output<void>();

  // the same rules as CreateProduct in the backend
  protected readonly form = this.fb.group({
    sku: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    description: [''],
    type: this.fb.control<ProductType>('GOODS'),
    categoryId: new FormControl<number | null>(null),
    uomId: new FormControl<number | null>(null, Validators.required),
    taxRateId: new FormControl<number | null>(null, Validators.required),
    salePrice: amount(null),
    purchasePrice: amount(0),
    reorderLevel: amount(0),
    active: [true],
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly categories = signal<Category[]>([]);
  protected readonly units = signal<Unit[]>([]);
  private readonly allTaxes = signal<TaxRate[]>([]);
  // the active taxes, and the one the product already has
  protected readonly taxes = computed(() =>
    this.allTaxes().filter((tax) => tax.active || tax.id === this.product()?.taxRateId),
  );

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const product = this.product();
    if (product) {
      this.form.patchValue({ ...product, description: product.description ?? '' });
    }
    // the three lists at the same time
    forkJoin([this.api.categories(), this.api.units(), this.api.taxRates()]).subscribe({
      next: ([categories, units, taxes]) => {
        this.categories.set(categories);
        this.units.set(units);
        this.allTaxes.set(taxes);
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

  // a service has no stock, so no reorder level: the field is hidden and must not block the form
  protected typeChanged(): void {
    if (this.form.controls.type.value === 'SERVICE') {
      this.form.controls.reorderLevel.setValue(0);
    }
  }

  protected submit(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    const { active, ...value } = this.form.getRawValue();
    const request: ProductRequest = {
      ...value,
      description: value.description.trim() || null,
      uomId: value.uomId!, // "!": Validators.required checked them above
      taxRateId: value.taxRateId!,
      salePrice: value.salePrice!,
      purchasePrice: value.purchasePrice!,
      reorderLevel: value.reorderLevel!,
    };
    const product = this.product();
    const call = product
      ? this.api.updateProduct(product.id, {
          product: request,
          active,
          lockVersion: product.lockVersion,
        })
      : this.api.createProduct(request);
    call.subscribe({
      next: (result) => {
        this.saved.emit(result);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
