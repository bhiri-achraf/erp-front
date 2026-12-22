import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './auth-layout.component.css',
  template: `
    <main class="grid-background flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div class="card flex w-full max-w-md flex-col gap-8 p-6 sm:p-10">
        <div class="flex flex-row items-center justify-center gap-2.5">
          <span
            class="flex size-9 items-center justify-center rounded-lg bg-brand-700 text-base font-semibold text-white"
            aria-hidden="true"
            >E</span
          >
          <span class="text-base font-medium text-stone-900">ERP</span>
        </div>
        <router-outlet />
      </div>
    </main>
  `,
})
export class AuthLayoutComponent {}
