import { HttpInterceptorFn } from '@angular/common/http';

// Every request of the app passes here before it leaves the browser.
// For now it changes nothing.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // TODO step 1: add "Authorization: Bearer <access token>"
  return next(req);
};
