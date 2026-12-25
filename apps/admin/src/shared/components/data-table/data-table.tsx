import { useEffect, useMemo, useRef } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Checkbox,
  EmptyState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { useTableSelection } from '@/shared/hooks/use-table-selection';
import { getAriaSort, toggleSortField } from '@/shared/utils/table-search';

import { DataTableBulkBar } from './data-table-bulk-bar';
import { DataTablePagination } from './data-table-pagination';
import { DataTableToolbar } from './data-table-toolbar';
import type { DataTableProps } from './data-table.types';

const SKELETON_ROW_COUNT = 8;

export function DataTable<TItem, TFilter>({
  items,
  getRowId,
  columns,
  renderMobileRow,
  total,
  page,
  limit,
  sort,
  search,
  filter,
  filterKey,
  activeFilterCount = 0,
  isLoading,
  isFetching = false,
  error = null,
  onRetry,
  onSearchChange,
  onSortChange,
  onPageChange,
  onLimitChange,
  onClearFilters,
  filtersSlot,
  bulkActions = [],
  allowSelectAllMatching = true,
  readOnly = false,
  readOnlyMessage,
  emptyTitle,
  emptyDescription,
  emptyAction,
  noResultsTitle,
  noResultsDescription,
  searchPlaceholder,
  selectionResetKey,
}: DataTableProps<TItem, TFilter>) {
  const t = useTranslations('Table');
  const tError = useTranslations('Error');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const pageRowIds = useMemo(() => items.map(getRowId), [items, getRowId]);
  const hasSelection = !readOnly && bulkActions.length > 0;
  const hasFiltersOrSearch = activeFilterCount > 0 || search.length > 0;

  const selection = useTableSelection({
    pageRowIds,
    total,
    filterKey,
  });

  useEffect(() => {
    if (selectionResetKey !== undefined) {
      selection.clearSelection();
    }
  }, [selectionResetKey]);

  const handlePageChange = (nextPage: number) => {
    onPageChange(nextPage);
    containerRef.current?.scrollIntoView({ block: 'start' });
  };

  const isReloading = !isLoading && isFetching;
  const showBulkBar = hasSelection && selection.selectedCount > 0;

  return (
    <div ref={containerRef} className="space-y-3">
      {readOnly && (
        <p className="text-xs text-muted-foreground">
          {readOnlyMessage ?? t('readOnlyNotice')}
        </p>
      )}

      {showBulkBar ? (
        <DataTableBulkBar
          selectedCount={selection.selectedCount}
          selectedOnPageCount={selection.selectedOnPageCount}
          total={total}
          isAllMatching={selection.isAllMatching}
          canOfferSelectAllMatching={
            allowSelectAllMatching && selection.canOfferSelectAllMatching
          }
          canDeleteSelected={selection.canDeleteSelected}
          selectionLimitReached={selection.selectionLimitReached}
          actions={bulkActions}
          buildSelection={() => selection.buildBulkSelection(filter)}
          onSelectAllMatching={selection.selectAllMatching}
          onClearSelection={selection.clearSelection}
        />
      ) : (
        <DataTableToolbar
          search={search}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          filtersSlot={filtersSlot}
          activeFilterCount={activeFilterCount}
          onClearFilters={onClearFilters}
        />
      )}

      {isReloading && (
        <div
          role="progressbar"
          aria-label={t('paginationNav')}
          className="h-0.5 w-full overflow-hidden rounded-full bg-primary/20"
        >
          <div className="h-full w-1/3 animate-pulse bg-primary" />
        </div>
      )}

      {error && !isLoading ? (
        <EmptyState
          role="alert"
          icon="alert-circle"
          title={t('errorTitle')}
          description={tError('loadFailedDescription')}
          action={
            onRetry && (
              <Button variant="secondary" size="compact" onClick={onRetry}>
                <Icons name="refresh-cw" className="size-4" />
                {tError('tryAgain')}
              </Button>
            )
          }
        />
      ) : !isLoading && items.length === 0 ? (
        hasFiltersOrSearch ? (
          <EmptyState
            icon="search"
            title={noResultsTitle ?? t('noResultsTitle')}
            description={noResultsDescription ?? t('noResultsDescription')}
            action={
              onClearFilters && (
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={onClearFilters}
                >
                  {t('clearFilters')}
                </Button>
              )
            }
          />
        ) : (
          <EmptyState
            icon="layers"
            title={emptyTitle ?? t('emptyTitle')}
            description={emptyDescription ?? t('emptyDescription')}
            action={!readOnly ? emptyAction : undefined}
          />
        )
      ) : (
        <>
          <div
            aria-busy={isLoading || isReloading}
            className={`hidden md:block ${isReloading ? 'opacity-60 transition-opacity' : ''}`}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  {hasSelection && (
                    <TableHead className="w-10">
                      <Checkbox
                        aria-label={t('selectAllOnPage')}
                        checked={selection.isPageAllSelected}
                        indeterminate={selection.isPageIndeterminate}
                        onCheckedChange={selection.togglePage}
                      />
                    </TableHead>
                  )}
                  {columns.map((column) => {
                    const ariaSort = column.sortField
                      ? getAriaSort(sort, column.sortField)
                      : undefined;
                    return (
                      <TableHead
                        key={column.id}
                        aria-sort={ariaSort}
                        className={column.headerClassName}
                      >
                        {column.sortField && onSortChange ? (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() =>
                              onSortChange(
                                toggleSortField(sort, column.sortField!),
                              )
                            }
                          >
                            <span>{column.header}</span>
                            <Icons
                              name={
                                ariaSort === 'ascending'
                                  ? 'chevron-up'
                                  : ariaSort === 'descending'
                                    ? 'chevron-down'
                                    : 'arrow-up-down'
                              }
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </button>
                        ) : (
                          column.header
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading
                  ? Array.from({ length: SKELETON_ROW_COUNT }).map(
                      (_, rowIndex) => (
                        <TableRow key={`skeleton-${rowIndex}`}>
                          {hasSelection && (
                            <TableCell>
                              <Skeleton className="size-4" />
                            </TableCell>
                          )}
                          {columns.map((column) => (
                            <TableCell
                              key={column.id}
                              className={column.className}
                            >
                              <Skeleton className="h-4 w-3/4" />
                            </TableCell>
                          ))}
                        </TableRow>
                      ),
                    )
                  : items.map((item) => {
                      const rowId = getRowId(item);
                      const selected =
                        hasSelection && selection.isRowSelected(rowId);
                      return (
                        <TableRow
                          key={rowId}
                          data-state={selected ? 'selected' : undefined}
                          className={
                            selected
                              ? 'bg-primary/12 hover:bg-primary/15'
                              : 'hover:bg-muted/50'
                          }
                        >
                          {hasSelection && (
                            <TableCell>
                              <Checkbox
                                aria-label={t('selectRow')}
                                checked={selected}
                                onCheckedChange={() =>
                                  selection.toggleRow(rowId)
                                }
                              />
                            </TableCell>
                          )}
                          {columns.map((column) => (
                            <TableCell
                              key={column.id}
                              className={column.className}
                            >
                              {column.cell(item)}
                            </TableCell>
                          ))}
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </div>

          <div
            aria-busy={isLoading || isReloading}
            className={`divide-y divide-border md:hidden ${isReloading ? 'opacity-60 transition-opacity' : ''}`}
          >
            {isLoading
              ? Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
                  <div key={`mobile-skeleton-${index}`} className="py-3">
                    <Skeleton className="mb-2 h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                ))
              : items.map((item) => {
                  const rowId = getRowId(item);
                  const selected =
                    hasSelection && selection.isRowSelected(rowId);
                  return (
                    <div
                      key={rowId}
                      className={`flex min-h-14 items-start gap-3 px-2 py-3 ${
                        selected ? 'bg-primary/12' : 'hover:bg-muted/50'
                      }`}
                    >
                      {hasSelection && (
                        <div className="pt-1">
                          <Checkbox
                            aria-label={t('selectRow')}
                            checked={selected}
                            onCheckedChange={() => selection.toggleRow(rowId)}
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        {renderMobileRow(item)}
                      </div>
                    </div>
                  );
                })}
          </div>

          {!isLoading && (
            <DataTablePagination
              page={page}
              limit={limit}
              total={total}
              onPageChange={handlePageChange}
              onLimitChange={onLimitChange}
            />
          )}
        </>
      )}
    </div>
  );
}
