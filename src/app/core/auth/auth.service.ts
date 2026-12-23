import { computed, inject, Injectable, signal } from '@angular/core';
import { LoginRequest, TokenResponse, UserResponse, UserRole } from './auth.models';
import { Observable, finalize, map, shareReplay, tap, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';

const ACCESS_TOKEN_KEY = 'erp.access_token';
const REFRESH_TOKEN_KEY = 'erp.refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  // the access token, null when nobody is logged in
  private readonly token = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  readonly accessToken = this.token.asReadonly();

  // the roles inside the token: the same ones the backend checks
  readonly roles = computed<UserRole[]>(() => readToken(this.token())?.roles ?? []);

  // the demo account: sees every page, changes nothing (the backend refuses its writes)
  readonly readOnly = computed(() => this.roles().includes('VIEWER'));

  // the refresh that is running now, shared by every request that waits for it
  private refreshing$: Observable<string> | null = null;

  // the logged-in user (GET /api/me)
  private readonly currentUser = signal<UserResponse | null>(null);
  readonly user = this.currentUser.asReadonly();

  me(): Observable<UserResponse> {
    return this.http.get<UserResponse>('/api/me').pipe(tap((user) => this.currentUser.set(user)));
  }

  login(request: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>('/api/auth/login', request)
      .pipe(tap((tokens) => this.saveTokens(tokens)));
  }

  // Gets a new access token with the refresh token, and returns it.
  // The backend accepts each refresh token only ONE time. If 3 requests get a 401 together,
  // they must share one call: 3 calls would send the same old token, and 2 would fail.
  refresh(): Observable<string> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token'));
    }
    if (!this.refreshing$) {
      this.refreshing$ = this.http.post<TokenResponse>('/api/auth/refresh', { refreshToken }).pipe(
        tap((tokens) => this.saveTokens(tokens)),
        map((tokens) => tokens.accessToken),
        finalize(() => (this.refreshing$ = null)),
        shareReplay(1),
      );
    }
    return this.refreshing$;
  }

  hasRefreshToken(): boolean {
    return localStorage.getItem(REFRESH_TOKEN_KEY) !== null;
  }

  // reads the end date inside the token; only the backend can check that the token is genuine
  isTokenValid(): boolean {
    const payload = readToken(this.token());
    return payload !== null && payload.exp * 1000 > Date.now();
  }

  logout(): void {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    this.clearTokens();
    if (refreshToken) {
      // the backend cancels this refresh token; if the call fails, the user is still logged out here
      this.http.post('/api/auth/logout', { refreshToken }).subscribe({ error: () => {} });
    }
  }

  // forgets the user in this browser
  clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.token.set(null);
    this.currentUser.set(null);
  }

  // localStorage keeps the tokens after a reload, the signal gives them to the interceptor
  private saveTokens(tokens: TokenResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    this.token.set(tokens.accessToken);
  }
}

// A JWT is "header.payload.signature". The payload is base64url JSON that anyone can read.
// "exp" is the end date in seconds. Returns null if it is not a real token.
function readToken(token: string | null): { exp: number; roles?: UserRole[] } | null {
  try {
    return JSON.parse(atob(token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}
