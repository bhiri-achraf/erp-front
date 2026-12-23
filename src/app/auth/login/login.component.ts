import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { errorMessage } from '../../core/auth/api-error';
import { DEMO_ACCOUNT } from '../../core/auth/demo-account';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // ?returnUrl=/invoices in the URL, added by authGuard
  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    // filled with the demo account, so a visitor only clicks "Log in"
    email: [DEMO_ACCOUNT.email, [Validators.required, Validators.email]],
    password: [DEMO_ACCOUNT.password, Validators.required],
  });
  protected readonly demo = DEMO_ACCOUNT;
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected invalid(name: 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // shows the errors of every field
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl() || '/dashboard'),
      error: (err) => {
        this.loading.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
