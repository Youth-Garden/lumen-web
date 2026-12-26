import { describe, expect, it } from 'vitest';

import {
  clampTablePage,
  DEFAULT_TABLE_LIMIT,
  DEFAULT_TABLE_PAGE,
  getAriaSort,
  MAX_SEARCH_LENGTH,
  parseTableSearch,
  serializeTableSearch,
  toggleSortField,
} from '../table-search';

describe('table-search', () => {
  const allowedSorts = ['term', 'level', 'updatedAt'] as const;

  it('should parse valid search, sort, page, and limit values', () => {
    expect(
      parseTableSearch(
        { search: '  apple  ', sort: '-updatedAt', page: '3', limit: '50' },
        allowedSorts,
      ),
    ).toEqual({
      search: 'apple',
      sort: '-updatedAt',
      page: 3,
      limit: 50,
    });
  });

  it('should fall back to defaults for unknown sort, bad page, or invalid limit', () => {
    expect(
      parseTableSearch(
        { search: 'a'.repeat(150), sort: 'unknown', page: '-2', limit: '101' },
        allowedSorts,
      ),
    ).toEqual({
      search: 'a'.repeat(MAX_SEARCH_LENGTH),
      sort: undefined,
      page: DEFAULT_TABLE_PAGE,
      limit: DEFAULT_TABLE_LIMIT,
    });
  });

  it('should omit default values when serializing URL search params', () => {
    expect(
      serializeTableSearch({
        search: '   ',
        page: 1,
        limit: 20,
        sort: undefined,
        level: [],
      }),
    ).toEqual({});

    expect(
      serializeTableSearch({
        search: '  apple ',
        page: 2,
        limit: 50,
        sort: 'term',
        level: ['A1'],
      }),
    ).toEqual({
      search: 'apple',
      page: 2,
      limit: 50,
      sort: 'term',
      level: ['A1'],
    });
  });

  it('should toggle sort direction and report aria-sort', () => {
    const first = toggleSortField(undefined, 'term');
    expect(first).toBe('term');
    expect(getAriaSort(first, 'term')).toBe('ascending');

    const second = toggleSortField(first, 'term');
    expect(second).toBe('-term');
    expect(getAriaSort(second, 'term')).toBe('descending');
    expect(getAriaSort(second, 'level')).toBe('none');
  });

  it('should clamp a page past the end to the last page', () => {
    expect(clampTablePage(9, 4)).toBe(4);
    expect(clampTablePage(2, 4)).toBe(2);
    expect(clampTablePage(3, 0)).toBe(1);
  });
});
