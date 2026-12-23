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
import { withoutBranch } from '../../../shared/tree';
import { Department, DepartmentsApi } from '../departments.api';
import { Employee, EmployeeRequest, EmployeesApi } from '../employees.api';

// One window for both: no employee = create, an employee = edit.
@Component({
  selector: 'app-employee-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-dialog.component.html',
})
export class EmployeeDialogComponent implements OnInit {
  private readonly api = inject(EmployeesApi);
  private readonly departmentsApi = inject(DepartmentsApi);

  readonly employee = input.required<Employee | null>();
  readonly saved = output<Employee>();
  readonly closed = output<void>();

  // the same rules as EmployeeRequest in the backend
  protected readonly form = inject(NonNullableFormBuilder).group({
    employeeNumber: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    firstName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    email: ['', [Validators.email, Validators.maxLength(255)]],
    phone: ['', Validators.maxLength(30)],
    jobTitle: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    departmentId: new FormControl<number | null>(null, Validators.required),
    managerId: new FormControl<number | null>(null),
    hireDate: ['', Validators.required],
    // 12 digits and 3 decimals at most, like @Digits in the backend
    baseSalary: new FormControl<number | null>(null, [
      Validators.required,
      Validators.pattern(/^\d{1,12}(\.\d{1,3})?$/),
    ]),
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly departments = signal<Department[]>([]);
  private readonly employees = signal<Employee[]>([]);

  // the managers we can choose: not the person, nor their team, nor someone who left
  // (the current manager stays in the list even if they left)
  protected readonly managers = computed(() => {
    const me = this.employee();
    const others = me
      ? withoutBranch(this.employees(), me.id, (employee) => employee.managerId)
      : this.employees();
    return others.filter((e) => e.status !== 'TERMINATED' || e.id === me?.managerId);
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  // inputs have no value yet in the constructor, so the form is filled here
  ngOnInit(): void {
    const employee = this.employee();
    if (employee) {
      // patchValue takes only the fields the form has, and ignores id, status…
      this.form.patchValue({
        ...employee,
        email: employee.email ?? '',
        phone: employee.phone ?? '',
      });
    }
    // the two lists at the same time
    forkJoin([this.departmentsApi.options(), this.api.options()]).subscribe({
      next: ([departments, employees]) => {
        this.departments.set(departments);
        this.employees.set(employees);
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    const value = this.form.getRawValue();
    const request: EmployeeRequest = {
      ...value,
      email: value.email.trim() || null, // an empty field is "no email", not ""
      phone: value.phone.trim() || null,
      departmentId: value.departmentId!, // "!": Validators.required checked them above
      baseSalary: value.baseSalary!,
    };
    const employee = this.employee();
    const call = employee ? this.api.update(employee.id, request) : this.api.create(request);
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
