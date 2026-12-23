import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../../core/auth/api-error';
import { Warehouse, WarehousesApi } from '../warehouses.api';

// One window for both: no warehouse = create, a warehouse = edit.
@Component({
  selector: 'app-warehouse-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-dialog.component.html',
})
export class WarehouseDialogComponent implements OnInit {
  private readonly api = inject(WarehousesApi);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly warehouse = input.required<Warehouse | null>();
  readonly saved = output<Warehouse>();
  readonly closed = output<void>();

  // the same rules as WarehouseRequest in the backend
  protected readonly form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    address: ['', Validators.maxLength(255)],
    city: ['', Validators.maxLength(100)],
    active: [true],
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const warehouse = this.warehouse();
    if (warehouse) {
      this.form.patchValue({
        ...warehouse,
        address: warehouse.address ?? '',
        city: warehouse.city ?? '',
      });
    }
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    // an empty text is sent as "", and the backend saves it as NULL (textOrNull)
    const request = this.form.getRawValue();
    const warehouse = this.warehouse();
    const call = warehouse ? this.api.update(warehouse.id, request) : this.api.create(request);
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
