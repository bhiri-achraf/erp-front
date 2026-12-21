import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UserRole } from '../../../core/auth/auth.models';
import { ROLES } from '../users.api';

// The role checkboxes, used by the create form and the change roles window.
// model() = an input that can also send its new value back: [(value)]="roles"
@Component({
  selector: 'app-role-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid gap-2 sm:grid-cols-2' },
  template: `
    @for (role of roles; track role.value) {
      <label
        class="flex cursor-pointer flex-row items-start gap-3 rounded-lg border border-stone-200 p-3 hover:bg-stone-50 has-checked:border-brand-600 has-checked:bg-brand-50 has-disabled:cursor-not-allowed has-disabled:opacity-60"
      >
        <input
          #box
          type="checkbox"
          class="mt-0.5 size-4 accent-brand-700"
          [checked]="value().includes(role.value)"
          [disabled]="lockAdmin() && role.value === 'ADMIN'"
          (change)="toggle(role.value, box.checked)"
        />
        <span class="flex flex-col">
          <span class="text-sm font-medium text-stone-900">{{ role.label }}</span>
          <span class="text-xs text-stone-500">{{ role.description }}</span>
        </span>
      </label>
    }
  `,
})
export class RolePickerComponent {
  readonly value = model.required<UserRole[]>();
  readonly lockAdmin = input(false);

  protected readonly roles = ROLES;

  // a new list each time: checked = add the role, unchecked = remove it
  protected toggle(role: UserRole, checked: boolean): void {
    const others = this.value().filter((r) => r !== role);
    this.value.set(checked ? [...others, role] : others);
  }
}
