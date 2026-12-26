import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, provideRouter } from '@angular/router';
import { authGuard, roleGuard } from './auth.guards';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

const unauthorized = { status: 401, statusText: 'Unauthorized' };

// a token that ends in some seconds (or ended, with a minus)
const token = (seconds: number, more: object = {}) =>
  `header.${btoa(JSON.stringify({ sub: '1', roles: ['SALES'], exp: Date.now() / 1000 + seconds, ...more }))}.signature`;

describe('login session', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  function logIn(accessToken: string): void {
    TestBed.inject(AuthService).login({ email: 'a@b.com', password: 'secret' }).subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken, refreshToken: 'r1' });
  }

  it('adds the token to a request, but never to a login', () => {
    const old = token(60);
    logIn(old);
    client.get('/api/products').subscribe();
    expect(http.expectOne('/api/products').request.headers.get('Authorization')).toBe(
      `Bearer ${old}`,
    );

    client.post('/api/auth/login', {}).subscribe();
    expect(http.expectOne('/api/auth/login').request.headers.has('Authorization')).toBe(false);
  });

  it('refreshes once when several requests get a 401 together, then sends them again', () => {
    logIn(token(-60));
    const answers: unknown[] = [];
    client.get('/api/products').subscribe((answer) => answers.push(answer));
    client.get('/api/me').subscribe((answer) => answers.push(answer));
    http.expectOne('/api/products').flush(null, unauthorized);
    http.expectOne('/api/me').flush(null, unauthorized);

    // expectOne fails if there are two: the backend accepts a refresh token only one time
    const refresh = http.expectOne('/api/auth/refresh');
    expect(refresh.request.body).toEqual({ refreshToken: 'r1' });
    const fresh = token(60);
    refresh.flush({ accessToken: fresh, refreshToken: 'r2' });

    for (const url of ['/api/products', '/api/me']) {
      const again = http.expectOne(url);
      expect(again.request.headers.get('Authorization')).toBe(`Bearer ${fresh}`);
      again.flush(url);
    }
    expect(answers).toEqual(['/api/products', '/api/me']);
  });

  it('goes back to login when the refresh is refused', () => {
    logIn(token(-60));
    client.get('/api/products').subscribe({ error: () => {} });
    http.expectOne('/api/products').flush(null, unauthorized);
    http.expectOne('/api/auth/refresh').flush(null, unauthorized);

    expect(TestBed.inject(AuthService).hasRefreshToken()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/auth/login'], { queryParams: { returnUrl: '/' } });
  });

  it('forgets the user on logout, even if the server does not answer', () => {
    logIn(token(60));
    const auth = TestBed.inject(AuthService);
    auth.logout();
    http.expectOne('/api/auth/logout').error(new ProgressEvent('error'));
    expect(auth.isTokenValid()).toBe(false);
    expect(auth.hasRefreshToken()).toBe(false);
  });

  it('refuses a token that is broken', () => {
    logIn('not-a-token');
    expect(TestBed.inject(AuthService).isTokenValid()).toBe(false);
  });

  it('keeps the session when the server is only down', () => {
    logIn(token(-60));
    client.get('/api/products').subscribe({ error: () => {} });
    http.expectOne('/api/products').flush(null, unauthorized);
    http.expectOne('/api/auth/refresh').flush(null, { status: 503, statusText: 'Down' });

    expect(TestBed.inject(AuthService).hasRefreshToken()).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  describe('the pages', () => {
    const run = (guard: CanActivateFn, url = '/users') =>
      TestBed.runInInjectionContext(() => guard({} as never, { url } as never));

    it('send a stranger to login, and remember the page', () => {
      expect(String(run(authGuard, '/invoices'))).toBe('/auth/login?returnUrl=%2Finvoices');
    });

    it('open only for the right roles', () => {
      logIn(token(60, { roles: ['SALES'] }));
      expect(run(roleGuard('ADMIN', 'SALES'))).toBe(true);
      expect(String(run(roleGuard('ADMIN')))).toBe('/dashboard');
    });
  });

  it('knows the read-only demo account', () => {
    logIn(token(60, { roles: ['VIEWER'] }));
    expect(TestBed.inject(AuthService).readOnly()).toBe(true);
  });
});
