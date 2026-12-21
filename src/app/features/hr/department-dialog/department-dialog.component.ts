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
import { errorMessage } from '../../../core/auth/api-error';
import { Department, DepartmentsApi } from '../departments.api';

// One window for both: no department = create, a department = edit it.
@Component({
  selector: 'app-department-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './department-dialog.component.html',
})
export class DepartmentDialogComponent implements OnInit {
  private readonly api = inject(DepartmentsApi);

  readonly department = input.required<Department | null>();
  readonly saved = output<Department>();
  readonly closed = output<void>();

  // the same rules as DepartmentRequest in the backend
  protected readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    parentId: new FormControl<number | null>(null),
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly all = signal<Department[]>([]);
  // the parents we can choose: not itself, and nothing inside it (the backend checks it too)
  protected readonly parents = computed(() => {
    const department = this.department();
    return department ? withoutBranch(this.all(), department.id) : this.all();
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const department = this.department();
    if (department) {
      const { code, name, parentId } = department;
      this.form.setValue({ code, name, parentId });
    }
    this.api.options().subscribe({
      next: (departments) => this.all.set(departments),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  protected invalid(name: 'code' | 'name'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    const department = this.department();
    const request = this.form.getRawValue();
    const call = department ? this.api.update(department.id, request) : this.api.create(request);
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

// removes a department, its children, their children…
function withoutBranch(all: Department[], id: number): Department[] {
  const removed = new Set([id]);
  let before = 0;
  while (removed.size > before) {
    before = removed.size;
    for (const department of all) {
      if (department.parentId !== null && removed.has(department.parentId)) {
        removed.add(department.id);
      }
    }
  }
  return all.filter((department) => !removed.has(department.id));
}
