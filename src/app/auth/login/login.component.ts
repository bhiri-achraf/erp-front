import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-2 text-center">
      <h1 class="text-2xl font-semibold tracking-tight text-stone-900">Log in to your account</h1>
      <p class="text-sm text-stone-500">The form is not built yet.</p>
    </section>
  `,
})
export class LoginComponent {}
