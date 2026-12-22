import { EMPTY, Observable, expand, reduce } from 'rxjs';
import { Page, PageQuery } from './table.models';

// Every row of a list, for a <select>: asks page after page, because the backend
// sends at most 100 rows at a time.
export function allPages<T>(
  load: (query: PageQuery) => Observable<Page<T>>,
  sort: string,
): Observable<T[]> {
  const ask = (page: number) => load({ page, size: 100, sort });
  return ask(0).pipe(
    expand((result) => (result.page + 1 < result.totalPages ? ask(result.page + 1) : EMPTY)),
    reduce((rows, result) => [...rows, ...result.items], [] as T[]),
  );
}
