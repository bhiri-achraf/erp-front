import { AbstractControl, ValidationErrors } from '@angular/forms';

// same rule as the backend: BCrypt accepts at most 72 bytes, and é takes 2
export function passwordMaxBytes(control: AbstractControl<string>): ValidationErrors | null {
  return new TextEncoder().encode(control.value).length <= 72 ? null : { tooLong: true };
}
