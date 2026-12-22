import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UserRole } from './auth.models';
import { AuthService } from './auth.service';

// The ERP pages: only for a logged-in user.
// This only hides pages. The real protection is the backend, which checks the token every time.
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const toLogin = inject(Router).createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url }, // login brings the user back to this page
  });

  if (auth.isTokenValid()) {
    return true;
  }
  if (!auth.hasRefreshToken()) {
    return toLogin;
  }
  // the access token is too old (the page was closed for a while): try to get a new one
  return auth.refresh().pipe(
    map(() => true),
    catchError((error) => {
      // the server is down: keep the session and open the page
      if (error instanceof HttpErrorResponse && error.status !== 401) {
        return of(true);
      }
      auth.clearTokens();
      return of(toLogin);
    }),
  );
};

// Login: a user who is already logged in goes to the ERP.
// If the session turns out to be over, authGuard clears it and sends the user back here.
export const guestGuard: CanActivateFn = () =>
  inject(AuthService).hasRefreshToken() ? inject(Router).createUrlTree(['/']) : true;

// Pages for some roles only: canActivate: [roleGuard('ADMIN')]. Others go to the dashboard.
// It runs after authGuard (the parent route), so the token is already fresh.
export const roleGuard =
  (...allowed: UserRole[]): CanActivateFn =>
  () =>
    inject(AuthService)
      .roles()
      .some((role) => allowed.includes(role)) || inject(Router).createUrlTree(['/dashboard']);
