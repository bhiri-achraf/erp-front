import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

// Every request of the app passes here before it leaves the browser.
// 1. Adds "Authorization: Bearer <access token>".
// 2. On a 401 (the access token is too old), gets a new one, then sends the request again, once.
// 3. If the refresh is refused too, the session is over: back to login.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // login, refresh, logout: no token, and never a refresh
  if (req.url.startsWith('/api/auth/')) {
    return next(req);
  }

  return sendWithToken(req, next, auth.accessToken()).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }
      return auth.refresh().pipe(
        catchError((refreshError) => {
          // the server is down: keep the session, it may work again in a minute
          if (refreshError instanceof HttpErrorResponse && refreshError.status !== 401) {
            return throwError(() => refreshError);
          }
          auth.clearTokens();
          router.navigate(['/auth/login'], { queryParams: { returnUrl: router.url } });
          return throwError(() => error);
        }),
        switchMap((newToken) => sendWithToken(req, next, newToken)),
      );
    }),
  );
};

// a request can't be modified, so we send a changed copy
function sendWithToken(req: HttpRequest<unknown>, next: HttpHandlerFn, token: string | null) {
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
}
