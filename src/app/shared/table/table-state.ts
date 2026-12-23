import { computed, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, catchError, switchMap } from 'rxjs';
import { errorMessage } from '../../core/auth/api-error';
import { Page, PageQuery } from './table.models';

// The memory of a list page: which page, which order, and the rows the backend sent.
// filters: the search and the choices above the table, for the lists that have them.
// Any change of page, size, sort or filters asks the backend again.
// Create it in a field of a component: it stops when the component is destroyed.
export class TableState<T extends { id: number }, F extends object = object> {
  private readonly filters: () => F;
  // back to the first page when the filters change: page 5 of the old list means nothing in the new one
  readonly page = linkedSignal({ source: () => this.filters(), computation: () => 0 });
  readonly size = signal(10);
  readonly sort = signal<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  private readonly version = signal(0); // +1 = ask again with the same page and sort
  private readonly result = signal<Page<T> | null>(null);

  readonly rows = computed(() => this.result()?.items ?? []);
  readonly total = computed(() => this.result()?.totalItems ?? 0);
  readonly pageCount = computed(() => Math.max(1, this.result()?.totalPages ?? 1));
  readonly from = computed(() => this.page() * this.size() + 1);
  readonly to = computed(() => Math.min(this.total(), (this.page() + 1) * this.size()));

  constructor(
    load: (query: PageQuery & F) => Observable<Page<T>>,
    filters: () => F = () => ({}) as F,
  ) {
    this.filters = computed(filters);
    const query = computed<PageQuery & F>(() => {
      this.version();
      const sort = this.sort();
      return {
        ...this.filters(),
        page: this.page(),
        size: this.size(),
        sort: sort ? `${sort.key},${sort.dir}` : null,
      };
    });

    toObservable(query)
      .pipe(
        // switchMap: a new question cancels the one still running, so an old answer never wins
        switchMap((q) => {
          this.loading.set(true);
          this.error.set(null);
          return load(q).pipe(
            catchError((err) => {
              this.error.set(errorMessage(err));
              this.loading.set(false);
              return EMPTY; // the error is shown, the table keeps listening
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((page) => {
        this.result.set(page);
        this.loading.set(false);
      });
  }

  goTo(page: number): void {
    this.page.set(page);
  }

  setSize(size: number): void {
    this.size.set(size);
    this.page.set(0);
  }

  // a click on a column title: A→Z, then Z→A, then the default order
  toggleSort(key: string): void {
    const current = this.sort();
    if (current?.key !== key) {
      this.sort.set({ key, dir: 'asc' });
    } else {
      this.sort.set(current.dir === 'asc' ? { key, dir: 'desc' } : null);
    }
    this.page.set(0);
  }

  reload(): void {
    this.version.update((v) => v + 1);
  }
}
