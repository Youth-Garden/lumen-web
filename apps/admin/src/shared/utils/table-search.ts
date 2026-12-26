export const DEFAULT_TABLE_PAGE = 1;
export const DEFAULT_TABLE_LIMIT = 20;
export const TABLE_PAGE_SIZES = [20, 50, 100] as const;
export const MAX_SEARCH_LENGTH = 100;
export const MAX_MANUAL_SELECTION = 500;
export const MAX_DELETE_SELECTION = 100;
export const MAX_FILTER_SELECTION = 6000;

export type TablePageSize = (typeof TABLE_PAGE_SIZES)[number];
export type AriaSortDirection = 'ascending' | 'descending' | 'none';

export interface TableQueryState {
  search: string;
  sort?: string;
  page: number;
  limit: TablePageSize;
}

const VALID_LIMITS = new Set<number>(TABLE_PAGE_SIZES);

export function normalizeSearchInput(value: string): string {
  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

export function parseTableSearch(
  raw: Record<string, unknown>,
  allowedSortFields: readonly string[],
): TableQueryState {
  const search =
    typeof raw.search === 'string' ? normalizeSearchInput(raw.search) : '';

  const rawPage = Number(raw.page);
  const page =
    Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : DEFAULT_TABLE_PAGE;

  const rawLimit = Number(raw.limit);
  const limit: TablePageSize = VALID_LIMITS.has(rawLimit)
    ? (rawLimit as TablePageSize)
    : DEFAULT_TABLE_LIMIT;

  let sort: string | undefined;
  if (typeof raw.sort === 'string' && raw.sort.length > 0) {
    const field = raw.sort.startsWith('-') ? raw.sort.slice(1) : raw.sort;
    if (allowedSortFields.includes(field)) {
      sort = raw.sort;
    }
  }

  return { search, sort, page, limit };
}

export function serializeTableSearch<T extends Record<string, unknown>>(
  state: Partial<TableQueryState> & T,
): Record<string, unknown> {
  const next: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(state)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;
    if (key === 'page' && value === DEFAULT_TABLE_PAGE) continue;
    if (key === 'limit' && value === DEFAULT_TABLE_LIMIT) continue;
    if (key === 'search' && typeof value === 'string') {
      const normalized = normalizeSearchInput(value);
      if (!normalized) continue;
      next[key] = normalized;
      continue;
    }
    next[key] = value;
  }

  return next;
}

export function toggleSortField(
  currentSort: string | undefined,
  field: string,
): string {
  if (currentSort === field) return `-${field}`;
  return field;
}

export function getAriaSort(
  currentSort: string | undefined,
  field: string,
): AriaSortDirection {
  if (currentSort === field) return 'ascending';
  if (currentSort === `-${field}`) return 'descending';
  return 'none';
}

export function clampTablePage(page: number, totalPages: number): number {
  if (totalPages < 1) return DEFAULT_TABLE_PAGE;
  if (page > totalPages) return totalPages;
  if (page < 1) return DEFAULT_TABLE_PAGE;
  return page;
}
