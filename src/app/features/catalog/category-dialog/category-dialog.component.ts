import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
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
import { errorMessage } from '../../../core/auth/api-error';
import { CatalogApi, Category } from '../catalog.api';

// Create only: the backend has no update for categories yet
@Component({
  selector: 'app-category-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-dialog.component.html',
})
export class CategoryDialogComponent {
  private readonly api = inject(CatalogApi);

  readonly categories = input.required<Category[]>(); // the page already has them
  readonly saved = output<string>(); // the name
  readonly closed = output<void>();

  // the same rules as CreateProductCategory in the backend
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    parentId: new FormControl<number | null>(null),
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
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
    this.api.createCategory(this.form.getRawValue()).subscribe({
      next: (category) => {
        this.saved.emit(category.name);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
