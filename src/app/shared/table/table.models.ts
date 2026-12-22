import { HttpParams } from '@angular/common/http';

// One page of a list, as the backend sends it (PageResponse in Spring)
export interface Page<T> {
  items: T[];
  page: number; // from 0
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface PageQuery {
  page: number;
  size: number;
  sort: string | null; // "email,asc"
}

// For a short list the backend sends whole, not in pages: cuts the page here
export function toPage<T>(all: T[], query: PageQuery): Page<T> {
  const start = query.page * query.size;
  return {
    items: all.slice(start, start + query.size),
    page: query.page,
    size: query.size,
    totalItems: all.length,
    totalPages: Math.ceil(all.length / query.size),
  };
}

export interface TableColumn {
  key: string; // matches <ng-template appCell="key">; also the name sent to the backend to sort
  label: string;
  sortable?: boolean;
  class?: string; // on the th and every td, e.g. 'max-md:hidden'
}

// { page: 0, sort: null } -> ?page=0 : empty values are not sent
export function toParams(query: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, String(value));
    }
  }
  return params;
}
