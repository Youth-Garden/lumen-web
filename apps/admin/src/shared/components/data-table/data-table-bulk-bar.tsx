import { useTranslations } from 'use-intl';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import type { BulkSelectionPayload } from '@/shared/hooks/use-table-selection';
import {
  MAX_DELETE_SELECTION,
  MAX_MANUAL_SELECTION,
} from '@/shared/utils/table-search';

import type { DataTableBulkAction } from './data-table.types';

interface DataTableBulkBarProps<TFilter> {
  selectedCount: number;
  selectedOnPageCount: number;
  total: number;
  isAllMatching: boolean;
  canOfferSelectAllMatching: boolean;
  canDeleteSelected: boolean;
  selectionLimitReached: boolean;
  actions: DataTableBulkAction<TFilter>[];
  buildSelection: () => BulkSelectionPayload<TFilter>;
  onSelectAllMatching: () => void;
  onClearSelection: () => void;
}

export function DataTableBulkBar<TFilter>({
  selectedCount,
  selectedOnPageCount,
  total,
  isAllMatching,
  canOfferSelectAllMatching,
  canDeleteSelected,
  selectionLimitReached,
  actions,
  buildSelection,
  onSelectAllMatching,
  onClearSelection,
}: DataTableBulkBarProps<TFilter>) {
  const t = useTranslations('Table');

  const visibleActions = actions.filter(
    (action) => !action.isDelete || canDeleteSelected,
  );
  const hasDeleteAction = actions.some((action) => action.isDelete);
  const showDeleteLimitNotice =
    hasDeleteAction && !isAllMatching && selectedCount > MAX_DELETE_SELECTION;

  const summaryText = isAllMatching
    ? t('selectedAllMatching', { total })
    : selectedOnPageCount < selectedCount
      ? t('selectedCrossPage', {
          total: selectedCount,
          onPage: selectedOnPageCount,
        })
      : t('selectedCount', { count: selectedCount });

  return (
    <div
      role="region"
      aria-label={t('bulkActions')}
      className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-lg bg-primary/10 px-3 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <IconButton
          type="button"
          size="icon-compact"
          aria-label={t('clearSelection')}
          onClick={onClearSelection}
        >
          <Icons name="x" className="size-4" />
        </IconButton>

        <span className="font-medium tabular-nums text-foreground">
          {summaryText}
        </span>

        {canOfferSelectAllMatching && (
          <Button
            type="button"
            variant="ghost"
            size="compact"
            onClick={onSelectAllMatching}
          >
            {t('selectAllMatching', { total })}
          </Button>
        )}

        {showDeleteLimitNotice && (
          <span className="text-xs text-muted-foreground">
            {t('deleteLimitNotice', { max: MAX_DELETE_SELECTION })}
          </span>
        )}

        {selectionLimitReached && (
          <span className="text-xs text-destructive" role="status">
            {t('selectionLimitReached', { max: MAX_MANUAL_SELECTION })}
          </span>
        )}
      </div>

      <div className="hidden items-center gap-2 md:flex">
        {visibleActions.map((action) => (
          <Button
            key={action.id}
            type="button"
            variant={action.variant ?? 'outline'}
            size="compact"
            onClick={() => action.onAction(buildSelection())}
          >
            {action.icon && <Icons name={action.icon} className="size-4" />}
            {action.label}
          </Button>
        ))}
      </div>

      {visibleActions.length > 0 && (
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button type="button" variant="outline" size="compact">
                  {t('bulkActions')}
                  <Icons name="chevron-down" className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {visibleActions.map((action) => (
                <DropdownMenuItem
                  key={action.id}
                  onClick={() => action.onAction(buildSelection())}
                >
                  {action.icon && (
                    <Icons name={action.icon} className="mr-2 size-4" />
                  )}
                  {action.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}
