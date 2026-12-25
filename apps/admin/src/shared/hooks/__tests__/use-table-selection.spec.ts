import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  MAX_DELETE_SELECTION,
  MAX_MANUAL_SELECTION,
} from '@/shared/utils/table-search';

import { useTableSelection } from '../use-table-selection';

describe('useTableSelection', () => {
  it('should keep selections across pages and clear them when filterKey changes', () => {
    const { result, rerender } = renderHook(
      ({ pageRowIds, filterKey }) =>
        useTableSelection({ pageRowIds, total: 50, filterKey }),
      {
        initialProps: {
          pageRowIds: ['id-1', 'id-2'],
          filterKey: 'level=A1',
        },
      },
    );

    act(() => result.current.toggleRow('id-1'));
    expect(result.current.selectedCount).toBe(1);

    rerender({ pageRowIds: ['id-3', 'id-4'], filterKey: 'level=A1' });
    act(() => result.current.toggleRow('id-3'));
    expect(result.current.selectedCount).toBe(2);
    expect(result.current.selectedOnPageCount).toBe(1);
    expect(result.current.buildBulkSelection({ level: 'A1' })).toEqual({
      ids: ['id-1', 'id-3'],
    });

    rerender({ pageRowIds: ['id-3', 'id-4'], filterKey: 'level=B1' });
    expect(result.current.selectedCount).toBe(0);
  });

  it('should offer select-all-matching and disable delete in filter mode', () => {
    const { result } = renderHook(() =>
      useTableSelection({
        pageRowIds: ['id-1', 'id-2'],
        total: 120,
        filterKey: '',
      }),
    );

    act(() => result.current.togglePage());
    expect(result.current.isPageAllSelected).toBe(true);
    expect(result.current.canOfferSelectAllMatching).toBe(true);
    expect(result.current.canDeleteSelected).toBe(true);

    act(() => result.current.selectAllMatching());
    expect(result.current.isAllMatching).toBe(true);
    expect(result.current.selectedCount).toBe(120);
    expect(result.current.canDeleteSelected).toBe(false);
    expect(result.current.buildBulkSelection({ search: 'run' })).toEqual({
      filter: { search: 'run' },
      expectedTotal: 120,
    });
  });

  it('should enforce the 100 delete cap and 500 manual selection cap', () => {
    const ids = Array.from(
      { length: MAX_MANUAL_SELECTION + 1 },
      (_, index) => `id-${index}`,
    );
    const { result } = renderHook(() =>
      useTableSelection({ pageRowIds: ids, total: 600, filterKey: '' }),
    );

    act(() => {
      for (let index = 0; index < MAX_DELETE_SELECTION + 1; index += 1) {
        result.current.toggleRow(ids[index]);
      }
    });
    expect(result.current.selectedCount).toBe(MAX_DELETE_SELECTION + 1);
    expect(result.current.canDeleteSelected).toBe(false);

    act(() => {
      for (
        let index = MAX_DELETE_SELECTION + 1;
        index <= MAX_MANUAL_SELECTION;
        index += 1
      ) {
        result.current.toggleRow(ids[index]);
      }
    });
    expect(result.current.selectedCount).toBe(MAX_MANUAL_SELECTION);
    expect(result.current.selectionLimitReached).toBe(true);
  });
});
