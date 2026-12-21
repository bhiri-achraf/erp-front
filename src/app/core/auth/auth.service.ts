import { Injectable, signal } from '@angular/core';
import { UserResponse } from './auth.models';

const ACCESS_TOKEN_KEY = 'erp.access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // the access token, null when nobody is logged in
  private readonly token = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  readonly accessToken = this.token.asReadonly();

  // the logged-in user (GET /api/me)
  private readonly currentUser = signal<UserResponse | null>(null);
  readonly user = this.currentUser.asReadonly();

  // TODO step 1: me()
  // TODO step 2: login()
  // TODO step 3: refresh(), logout()
}
