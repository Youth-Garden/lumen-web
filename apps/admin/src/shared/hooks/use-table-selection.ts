import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  MAX_DELETE_SELECTION,
  MAX_MANUAL_SELECTION,
} from '@/shared/utils/table-search';

export type BulkSelectionPayload<TFilter> =
  { ids: string[] } | { filter: TFilter; expectedTotal: number };

export interface UseTableSelectionProps {
  pageRowIds: string[];
  total: number;
  /** Changing this key (e.g. serialized search + filters) clears selection. */
  filterKey: string;
}

export function useTableSelection({
  pageRowIds,
  total,
  filterKey,
}: UseTableSelectionProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [isAllMatching, setIsAllMatching] = useState(false);
  const [selectionLimitReached, setSelectionLimitReached] = useState(false);
  const previousFilterKey = useRef(filterKey);

  useEffect(() => {
    if (previousFilterKey.current !== filterKey) {
      previousFilterKey.current = filterKey;
      setSelectedIds(new Set());
      setIsAllMatching(false);
      setSelectionLimitReached(false);
    }
  }, [filterKey]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    setIsAllMatching(false);
    setSelectionLimitReached(false);
  }, []);

  const toggleRow = useCallback((id: string) => {
    setIsAllMatching(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setSelectionLimitReached(false);
        return next;
      }
      if (next.size >= MAX_MANUAL_SELECTION) {
        setSelectionLimitReached(true);
        return prev;
      }
      next.add(id);
      setSelectionLimitReached(false);
      return next;
    });
  }, []);

  const togglePage = useCallback(() => {
    if (pageRowIds.length === 0) return;
    setIsAllMatching(false);
    setSelectedIds((prev) => {
      const allOnPageSelected = pageRowIds.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allOnPageSelected) {
        for (const id of pageRowIds) next.delete(id);
        setSelectionLimitReached(false);
        return next;
      }
      let hitLimit = false;
      for (const id of pageRowIds) {
        if (next.has(id)) continue;
        if (next.size >= MAX_MANUAL_SELECTION) {
          hitLimit = true;
          break;
        }
        next.add(id);
      }
      setSelectionLimitReached(hitLimit);
      return next;
    });
  }, [pageRowIds]);

  const selectAllMatching = useCallback(() => {
    if (total <= 0) return;
    setIsAllMatching(true);
    setSelectionLimitReached(false);
  }, [total]);

  const selectedOnPageCount = useMemo(() => {
    if (isAllMatching) return pageRowIds.length;
    return pageRowIds.filter((id) => selectedIds.has(id)).length;
  }, [isAllMatching, pageRowIds, selectedIds]);

  const isPageAllSelected =
    pageRowIds.length > 0 && selectedOnPageCount === pageRowIds.length;
  const isPageIndeterminate = !isPageAllSelected && selectedOnPageCount > 0;
  const selectedCount = isAllMatching ? total : selectedIds.size;
  const canOfferSelectAllMatching =
    !isAllMatching && isPageAllSelected && total > selectedIds.size;
  const canDeleteSelected =
    !isAllMatching &&
    selectedIds.size > 0 &&
    selectedIds.size <= MAX_DELETE_SELECTION;

  const isRowSelected = useCallback(
    (id: string) => isAllMatching || selectedIds.has(id),
    [isAllMatching, selectedIds],
  );

  const buildBulkSelection = useCallback(
    <TFilter>(filter: TFilter): BulkSelectionPayload<TFilter> => {
      if (isAllMatching) {
        return { filter, expectedTotal: total };
      }
      return { ids: Array.from(selectedIds) };
    },
    [isAllMatching, selectedIds, total],
  );

  return {
    selectedIds,
    selectedCount,
    selectedOnPageCount,
    isAllMatching,
    isPageAllSelected,
    isPageIndeterminate,
    selectionLimitReached,
    canOfferSelectAllMatching,
    canDeleteSelected,
    isRowSelected,
    toggleRow,
    togglePage,
    selectAllMatching,
    clearSelection,
    buildBulkSelection,
  };
}
