import type { ReactNode } from 'react';

import type { IconName } from '@lumen/uikit/icons';

import type { BulkSelectionPayload } from '@/shared/hooks/use-table-selection';
import type { TablePageSize } from '@/shared/utils/table-search';

export interface DataTableColumn<TItem> {
  id: string;
  header: ReactNode;
  sortField?: string;
  cell: (item: TItem) => ReactNode;
  /** Optional responsive visibility classes (e.g. "hidden lg:table-cell"). */
  className?: string;
  headerClassName?: string;
}

export interface DataTableBulkAction<TFilter> {
  id: string;
  label: string;
  icon?: IconName;
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  /** When true, hidden if "all matching" is chosen or > 100 rows are selected. */
  isDelete?: boolean;
  onAction: (selection: BulkSelectionPayload<TFilter>) => void;
}

export interface DataTableProps<TItem, TFilter> {
  items: TItem[];
  getRowId: (item: TItem) => string;
  columns: DataTableColumn<TItem>[];
  renderMobileRow: (item: TItem) => ReactNode;
  total: number;
  page: number;
  limit: TablePageSize;
  sort?: string;
  search: string;
  filter: TFilter;
  filterKey: string;
  activeFilterCount?: number;
  isLoading: boolean;
  isFetching?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onSearchChange: (search: string) => void;
  onSortChange?: (sort: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: TablePageSize) => void;
  onClearFilters?: () => void;
  filtersSlot?: ReactNode;
  bulkActions?: DataTableBulkAction<TFilter>[];
  allowSelectAllMatching?: boolean;
  readOnly?: boolean;
  readOnlyMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  noResultsTitle?: string;
  noResultsDescription?: string;
  searchPlaceholder?: string;
  /** Optional external clear trigger (increment to clear selection after bulk success). */
  selectionResetKey?: number;
}
