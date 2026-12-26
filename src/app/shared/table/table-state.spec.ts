import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { allPages } from './all-pages';
import { Page, PageQuery } from './table.models';
import { TableState } from './table-state';

type Row = { id: number };
type Query = PageQuery & { search: string };

const page = (ids: number[], number = 0, totalPages = 1): Page<Row> => ({
  items: ids.map((id) => ({ id })),
  page: number,
  size: 10,
  totalItems: 25,
  totalPages,
});

describe('table state', () => {
  const search = signal('');
  let asked: Query[];
  let answer: (query: Query) => Observable<Page<Row>>;

  function create(): TableState<Row, { search: string }> {
    const table = TestBed.runInInjectionContext(
      () =>
        new TableState<Row, { search: string }>(
          (query) => {
            asked.push(query);
            return answer(query);
          },
          () => ({ search: search() }),
        ),
    );
    TestBed.tick();
    return table;
  }

  beforeEach(() => {
    search.set('');
    asked = [];
    answer = () => of(page([1, 2], 0, 3));
  });

  it('asks for the first page, and shows it', () => {
    const table = create();
    expect(asked).toEqual([{ search: '', page: 0, size: 10, sort: null }]);
    expect(table.rows().map((row) => row.id)).toEqual([1, 2]);
    expect(table.loading()).toBe(false);
    table.goTo(2);
    expect([table.from(), table.to()]).toEqual([21, 25]); // the last page is not full
  });

  it('goes back to the first page when the search changes', () => {
    const table = create();
    table.goTo(2);
    TestBed.tick();
    search.set('chair');
    TestBed.tick();
    expect(asked.at(-1)).toEqual({ search: 'chair', page: 0, size: 10, sort: null });
  });

  it('sorts A to Z, then Z to A, then not at all', () => {
    const table = create();
    for (let click = 0; click < 3; click++) {
      table.toggleSort('name');
      TestBed.tick();
    }
    expect(asked.slice(1).map((query) => query.sort)).toEqual(['name,asc', 'name,desc', null]);
  });

  it('ignores an old answer that comes after a new question', () => {
    const slow = new Subject<Page<Row>>();
    answer = (query) => (query.search ? of(page([7])) : slow);
    const table = create();
    search.set('chair');
    TestBed.tick();
    slow.next(page([1, 2]));
    expect(table.rows().map((row) => row.id)).toEqual([7]);
  });

  it('still works after an error', () => {
    answer = () => throwError(() => new Error('no'));
    const table = create();
    expect(table.error()).toBeTruthy();
    expect(table.loading()).toBe(false);

    answer = () => of(page([5]));
    table.reload();
    TestBed.tick();
    expect(table.error()).toBeNull();
    expect(table.rows().map((row) => row.id)).toEqual([5]);
  });
});

describe('allPages', () => {
  it('asks page after page, and puts the rows together', () => {
    const pages = [page([1, 2], 0, 3), page([3], 1, 3), page([4], 2, 3)];
    const asked: number[] = [];
    let rows: Row[] = [];
    allPages<Row>((query) => {
      asked.push(query.page);
      return of(pages[query.page]);
    }, 'name,asc').subscribe((all) => (rows = all));
    expect(asked).toEqual([0, 1, 2]);
    expect(rows.map((row) => row.id)).toEqual([1, 2, 3, 4]);
  });
});
