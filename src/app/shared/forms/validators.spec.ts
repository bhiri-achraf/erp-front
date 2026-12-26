import { FormControl } from '@angular/forms';
import { passwordMaxBytes } from './validators';

describe('passwordMaxBytes', () => {
  const check = (password: string) =>
    passwordMaxBytes(new FormControl(password, { nonNullable: true }));

  it('counts bytes, not letters: é takes 2', () => {
    expect(check('a'.repeat(72))).toBeNull();
    expect(check('a'.repeat(73))).toEqual({ tooLong: true });
    expect(check('é'.repeat(36))).toBeNull();
    expect(check('é'.repeat(37))).toEqual({ tooLong: true });
  });
});
