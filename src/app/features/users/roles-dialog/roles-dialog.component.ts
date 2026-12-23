import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { errorMessage } from '../../../core/auth/api-error';
import { UserResponse } from '../../../core/auth/auth.models';
import { RolePickerComponent } from '../role-picker/role-picker.component';
import { UsersApi } from '../users.api';

// Opens as soon as it is on the page. <dialog> is the browser's own window:
// it closes with Escape, keeps the keyboard inside, and gives the focus back at the end.
@Component({
  selector: 'app-roles-dialog',
  imports: [RolePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './roles-dialog.component.html',
})
export class RolesDialogComponent {
  private readonly api = inject(UsersApi);

  readonly user = input.required<UserResponse>();
  readonly isMe = input(false);
  readonly saved = output<UserResponse>();
  readonly closed = output<void>();

  // starts with the user's roles; the checkboxes change this copy, not the user
  protected readonly roles = linkedSignal(() => this.user().roles);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected close(): void {
    this.dialog().nativeElement.close(); // sends the (close) event, like Escape
  }

  protected save(): void {
    if (this.saving()) {
      return; // a double-click must not save it twice
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.updateRoles(this.user().id, this.roles()).subscribe({
      next: (user) => {
        this.saved.emit(user);
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
