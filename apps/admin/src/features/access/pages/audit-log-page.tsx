import { useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

import {
  Badge,
  Button,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@lumen/uikit/components';

import type { AuditLogEntry, AuditLogParams } from '@/services/access';
import { DataTable } from '@/shared/components/data-table/data-table';
import type { DataTableColumn } from '@/shared/components/data-table/data-table.types';
import { PageHeader } from '@/shared/components/page-header';
import { RouteEnum } from '@/shared/enums';
import { usePageTitle } from '@/shared/hooks';
import {
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';

import { useAuditLogs } from '../hooks';

export interface AuditSearchState {
  actorId?: string;
  action?: string;
  targetType?: string;
  batchId?: string;
  from?: string;
  to?: string;
  page: number;
  limit: TablePageSize;
}

export function AuditLogPage() {
  const t = useTranslations('Access');
  usePageTitle(t('audit.title'));

  const searchState = useSearch({ from: '/staff/audit' });
  const navigate = useNavigate();
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(
    null,
  );

  const filterParams: AuditLogParams = useMemo(
    () => ({
      actorId: searchState.actorId || undefined,
      action: searchState.action || undefined,
      targetType: searchState.targetType || undefined,
      batchId: searchState.batchId || undefined,
      from: searchState.from || undefined,
      to: searchState.to || undefined,
    }),
    [searchState],
  );

  const logsQuery = useAuditLogs({
    ...filterParams,
    page: searchState.page,
    limit: searchState.limit,
  });

  const updateSearch = (patch: Partial<AuditSearchState>, replace = false) => {
    void navigate({
      to: RouteEnum.AUDIT,
      search: {
        ...searchState,
        ...patch,
      },
      replace,
    });
  };

  const columns: DataTableColumn<AuditLogEntry>[] = useMemo(
    () => [
      {
        id: 'time',
        header: t('audit.columns.time'),
        cell: (entry) => (
          <time
            dateTime={entry.createdAt}
            title={new Date(entry.createdAt).toLocaleString()}
            className="text-xs tabular-nums text-muted-foreground"
          >
            {new Date(entry.createdAt).toLocaleString()}
          </time>
        ),
      },
      {
        id: 'actor',
        header: t('audit.columns.actor'),
        cell: (entry) => (
          <span className="text-sm text-foreground">
            {entry.actor.fullName || entry.actor.type}
          </span>
        ),
      },
      {
        id: 'action',
        header: t('audit.columns.action'),
        cell: (entry) => (
          <button
            type="button"
            className="font-mono text-xs text-primary hover:underline"
            onClick={() => setSelectedEntry(entry)}
          >
            {entry.action}
          </button>
        ),
      },
      {
        id: 'target',
        header: t('audit.columns.target'),
        cell: (entry) => (
          <div className="space-y-0.5">
            <span className="text-sm text-foreground">
              {entry.targetLabel || entry.targetId || '—'}
            </span>
            <p className="text-xs text-muted-foreground">{entry.targetType}</p>
          </div>
        ),
      },
      {
        id: 'batch',
        header: t('audit.columns.batch'),
        className: 'hidden lg:table-cell',
        headerClassName: 'hidden lg:table-cell',
        cell: (entry) =>
          entry.batchId ? (
            <Button
              type="button"
              variant="ghost"
              size="compact"
              onClick={() =>
                updateSearch({
                  batchId: entry.batchId ?? undefined,
                  page: DEFAULT_TABLE_PAGE,
                })
              }
            >
              {t('audit.viewBatch')}
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    [t],
  );

  const activeFilterCount =
    (searchState.actorId ? 1 : 0) +
    (searchState.action ? 1 : 0) +
    (searchState.targetType ? 1 : 0) +
    (searchState.batchId ? 1 : 0) +
    (searchState.from ? 1 : 0) +
    (searchState.to ? 1 : 0);

  const items = logsQuery.data?.items ?? [];
  const total = logsQuery.data?.meta.totalItems ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader title={t('audit.title')} />

      <DataTable
        items={items}
        getRowId={(entry) => entry.id}
        columns={columns}
        renderMobileRow={(entry) => (
          <button
            type="button"
            className="w-full space-y-1 text-left"
            onClick={() => setSelectedEntry(entry)}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-foreground">
                {entry.action}
              </span>
              <Badge variant="outline" size="sm">
                {entry.targetType}
              </Badge>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {entry.actor.fullName || entry.actor.type} ·{' '}
              {entry.targetLabel || entry.targetId || '—'}
            </p>
          </button>
        )}
        total={total}
        page={searchState.page}
        limit={searchState.limit}
        search={searchState.action ?? ''}
        searchPlaceholder={t('audit.actionPlaceholder')}
        filter={filterParams}
        filterKey={JSON.stringify(filterParams)}
        activeFilterCount={activeFilterCount}
        isLoading={logsQuery.isLoading}
        isFetching={logsQuery.isFetching}
        error={logsQuery.error}
        onRetry={() => void logsQuery.refetch()}
        onSearchChange={(nextAction) =>
          updateSearch(
            { action: nextAction || undefined, page: DEFAULT_TABLE_PAGE },
            true,
          )
        }
        onPageChange={(nextPage) => updateSearch({ page: nextPage })}
        onLimitChange={(nextLimit) =>
          updateSearch({ limit: nextLimit, page: DEFAULT_TABLE_PAGE })
        }
        onClearFilters={() =>
          updateSearch({
            actorId: undefined,
            action: undefined,
            targetType: undefined,
            batchId: undefined,
            from: undefined,
            to: undefined,
            page: DEFAULT_TABLE_PAGE,
          })
        }
        filtersSlot={
          <>
            <Input
              size="compact"
              value={searchState.actorId ?? ''}
              placeholder={t('audit.actorIdPlaceholder')}
              aria-label={t('audit.actorIdPlaceholder')}
              className="w-44 text-base md:text-sm"
              onChange={(event) =>
                updateSearch({
                  actorId: event.target.value.trim() || undefined,
                  page: DEFAULT_TABLE_PAGE,
                })
              }
            />
            <Input
              size="compact"
              value={searchState.targetType ?? ''}
              placeholder={t('audit.targetTypePlaceholder')}
              aria-label={t('audit.targetTypePlaceholder')}
              className="w-36 text-base md:text-sm"
              onChange={(event) =>
                updateSearch({
                  targetType: event.target.value.trim() || undefined,
                  page: DEFAULT_TABLE_PAGE,
                })
              }
            />
            <Input
              type="date"
              size="compact"
              value={searchState.from ? searchState.from.slice(0, 10) : ''}
              aria-label={t('audit.fromDate')}
              className="w-36 text-base md:text-sm"
              onChange={(event) =>
                updateSearch({
                  from: event.target.value
                    ? `${event.target.value}T00:00:00.000Z`
                    : undefined,
                  page: DEFAULT_TABLE_PAGE,
                })
              }
            />
            <Input
              type="date"
              size="compact"
              value={searchState.to ? searchState.to.slice(0, 10) : ''}
              aria-label={t('audit.toDate')}
              className="w-36 text-base md:text-sm"
              onChange={(event) =>
                updateSearch({
                  to: event.target.value
                    ? `${event.target.value}T23:59:59.999Z`
                    : undefined,
                  page: DEFAULT_TABLE_PAGE,
                })
              }
            />
          </>
        }
      />

      <Sheet
        open={selectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null);
        }}
      >
        <SheetContent side="right" showCloseButton={false}>
          <SheetHeader className="flex-row items-center justify-between">
            <SheetTitle className="font-mono text-sm">
              {selectedEntry?.action ?? t('audit.detailTitle')}
            </SheetTitle>
            <SheetClose />
          </SheetHeader>

          {selectedEntry && (
            <div className="space-y-4 overflow-y-auto p-4 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  {t('audit.before')}
                </p>
                <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono">
                  {selectedEntry.before
                    ? JSON.stringify(selectedEntry.before, null, 2)
                    : '—'}
                </pre>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  {t('audit.after')}
                </p>
                <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono">
                  {selectedEntry.after
                    ? JSON.stringify(selectedEntry.after, null, 2)
                    : '—'}
                </pre>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
