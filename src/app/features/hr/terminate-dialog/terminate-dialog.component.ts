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
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../../core/auth/api-error';
import { Employee, EmployeesApi } from '../employees.api';

// Asks the end date: ending a contract can't be undone from the app.
@Component({
  selector: 'app-terminate-dialog',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './terminate-dialog.component.html',
})
export class TerminateDialogComponent {
  private readonly api = inject(EmployeesApi);

  readonly employee = input.required<Employee>();
  readonly saved = output<Employee>();
  readonly closed = output<void>();

  protected readonly date = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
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
    if (this.date.invalid) {
      this.date.markAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.terminate(this.employee().id, this.date.value).subscribe({
      next: (employee) => {
        this.saved.emit(employee);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
