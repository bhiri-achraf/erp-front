import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/auth/api-error';
import { UserRole } from '../../../core/auth/auth.models';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { passwordMaxBytes } from '../../../shared/forms/validators';
import { RolePickerComponent } from '../role-picker/role-picker.component';
import { UsersApi } from '../users.api';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, RolePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-form.component.html',
  host: { class: 'flex flex-col gap-6' },
})
export class UserFormComponent {
  private readonly api = inject(UsersApi);
  private readonly router = inject(Router);

  // the same rules as CreateUserDto in the backend
  protected readonly form = inject(NonNullableFormBuilder).group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), passwordMaxBytes]],
    // Validators.required also refuses an empty list
    roles: [['EMPLOYEE'] as UserRole[], Validators.required],
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected invalid(name: 'fullName' | 'email' | 'password' | 'roles'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected setRoles(roles: UserRole[]): void {
    this.form.controls.roles.setValue(roles);
    this.form.controls.roles.markAsTouched();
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
    this.api.create({ ...value, fullName: value.fullName.trim() }).subscribe({
      next: (user) =>
        this.router.navigate(['/users'], {
          state: { notice: `${user.fullName} can log in now.` },
        }),
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
