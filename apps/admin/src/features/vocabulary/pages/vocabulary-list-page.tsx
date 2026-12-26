import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { i18nText, Locale } from '@lumen/utils';

import {
  CefrLevel,
  MissingWordPart,
  TranslationStatus,
  type AdminWordImpact,
  type AdminWordListParams,
  type AdminWordRow,
} from '@/services/vocabulary';
import { DataTable } from '@/shared/components/data-table/data-table';
import type {
  DataTableBulkAction,
  DataTableColumn,
} from '@/shared/components/data-table/data-table.types';
import { ConfirmActionDialog } from '@/shared/components/dialogs/confirm-action-dialog';
import { PageHeader } from '@/shared/components/page-header';
import { Permission, RouteEnum } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import type { BulkSelectionPayload } from '@/shared/hooks/use-table-selection';
import {
  classifyBulkError,
  isDeleteImpactChangedError,
} from '@/shared/utils/bulk-result';
import {
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';
import { useLanguageStore } from '@/store';

import { BulkLevelDialog } from '../components/bulk-level-dialog';
import { TranslationStatusBadge } from '../components/translation-status-badge';
import {
  useAdminWords,
  useBulkDeleteWords,
  useBulkWordImpact,
  useBulkWordLevel,
} from '../hooks';

export interface VocabularySearchState {
  search: string;
  level?: string;
  status?: string;
  missing?: string;
  folderId?: string;
  topicId?: string;
  sort?: string;
  page: number;
  limit: TablePageSize;
}

const LEVELS = Object.values(CefrLevel);
const STATUSES = Object.values(TranslationStatus);
const MISSING_PARTS = Object.values(MissingWordPart);

export function VocabularyListPage() {
  const t = useTranslations('Vocabulary');
  const tTable = useTranslations('Table');
  const locale = useLanguageStore((state) => state.locale);
  const can = useCan();
  usePageTitle(t('title'));

  const searchState = useSearch({ from: '/staff/vocabulary' });
  const navigate = useNavigate();

  const [selectionResetKey, setSelectionResetKey] = useState(0);
  const [levelSelection, setLevelSelection] =
    useState<BulkSelectionPayload<AdminWordListParams> | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [deleteImpact, setDeleteImpact] = useState<AdminWordImpact | null>(
    null,
  );
  const [deleteImpactChanged, setDeleteImpactChanged] = useState(false);

  const filterParams: AdminWordListParams = useMemo(
    () => ({
      search: searchState.search || undefined,
      level: searchState.level ? [searchState.level] : undefined,
      status: searchState.status ? [searchState.status] : undefined,
      missing: searchState.missing ? [searchState.missing] : undefined,
      folderId: searchState.folderId,
      topicId: searchState.topicId,
    }),
    [searchState],
  );

  const listQuery = useAdminWords({
    ...filterParams,
    sort: searchState.sort,
    page: searchState.page,
    limit: searchState.limit,
  });

  const bulkLevelMutation = useBulkWordLevel();
  const bulkImpactMutation = useBulkWordImpact();
  const bulkDeleteMutation = useBulkDeleteWords();

  const updateSearch = (
    patch: Partial<VocabularySearchState>,
    replace = false,
  ) => {
    void navigate({
      to: RouteEnum.VOCABULARY,
      search: {
        ...searchState,
        ...patch,
      },
      replace,
    });
  };

  const canCreate = can(Permission.VOCABULARY_CREATE);
  const canUpdate = can(Permission.VOCABULARY_UPDATE);
  const canDelete = can(Permission.VOCABULARY_DELETE);
  const isReadOnly = !canCreate && !canUpdate && !canDelete;

  const openBulkDelete = (ids: string[]) => {
    setDeleteIds(ids);
    setDeleteImpact(null);
    setDeleteImpactChanged(false);
    bulkImpactMutation.mutate(ids, {
      onSuccess: (impact) => setDeleteImpact(impact),
    });
  };

  const bulkActions: DataTableBulkAction<AdminWordListParams>[] =
    useMemo(() => {
      const actions: DataTableBulkAction<AdminWordListParams>[] = [];
      if (canUpdate) {
        actions.push({
          id: 'change-level',
          label: t('bulk.changeLevel'),
          icon: 'tag',
          onAction: (selection) => setLevelSelection(selection),
        });
      }
      if (canDelete) {
        actions.push({
          id: 'delete',
          label: t('bulk.delete'),
          icon: 'trash-2',
          variant: 'destructive',
          isDelete: true,
          onAction: (selection) => {
            if ('ids' in selection) openBulkDelete(selection.ids);
          },
        });
      }
      return actions;
    }, [canUpdate, canDelete, t]);

  const handleConfirmBulkLevel = async (level: CefrLevel | null) => {
    if (!levelSelection) return;
    try {
      const result = await bulkLevelMutation.mutateAsync({
        selection: levelSelection,
        cefrLevel: level,
      });
      toast.success(
        result.unchanged > 0
          ? tTable('bulkChangedWithUnchanged', {
              changed: result.changed,
              unchanged: result.unchanged,
            })
          : tTable('bulkChanged', { changed: result.changed }),
      );
      setLevelSelection(null);
      setSelectionResetKey((prev) => prev + 1);
    } catch (error) {
      const outcome = classifyBulkError(error);
      if (outcome.kind === 'selection_changed') {
        toast.error(tTable('bulkSelectionChanged'));
        setLevelSelection(null);
        setSelectionResetKey((prev) => prev + 1);
        void listQuery.refetch();
      } else if (outcome.kind === 'selection_too_large') {
        toast.error(tTable('bulkSelectionTooLarge', { max: 6000 }));
      } else {
        toast.error(tTable('bulkFailed'));
      }
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (!deleteIds || !deleteImpact) return;
    try {
      const result = await bulkDeleteMutation.mutateAsync({
        ids: deleteIds,
        expectedLearners: deleteImpact.learners,
      });
      toast.success(tTable('bulkChanged', { changed: result.changed }));
      setDeleteIds(null);
      setSelectionResetKey((prev) => prev + 1);
    } catch (error) {
      if (isDeleteImpactChangedError(error)) {
        setDeleteImpactChanged(true);
        bulkImpactMutation.mutate(deleteIds, {
          onSuccess: (impact) => setDeleteImpact(impact),
        });
      }
    }
  };

  const columns: DataTableColumn<AdminWordRow>[] = useMemo(
    () => [
      {
        id: 'term',
        header: t('columns.word'),
        sortField: 'term',
        cell: (row) => (
          <div className="space-y-0.5">
            <Link
              to={RouteEnum.VOCABULARY_DETAIL}
              params={{ wordId: row.id }}
              className="font-medium text-foreground hover:underline"
            >
              {row.term}
            </Link>
            {row.phoneticUs && (
              <p className="font-mono text-xs text-muted-foreground">
                {row.phoneticUs}
              </p>
            )}
          </div>
        ),
      },
      {
        id: 'meaning',
        header: t('columns.meaning'),
        cell: (row) => (
          <div className="max-w-xs space-y-0.5">
            {row.partOfSpeech && (
              <span className="text-xs italic text-muted-foreground">
                {row.partOfSpeech}
              </span>
            )}
            <p className="truncate text-sm text-foreground">
              {i18nText(row.meaning, locale) ||
                i18nText(row.meaning, Locale.EN) ||
                '—'}
            </p>
          </div>
        ),
      },
      {
        id: 'level',
        header: t('columns.level'),
        sortField: 'cefrLevel',
        cell: (row) =>
          row.cefrLevel ? (
            <Badge
              variant="subtle"
              size="sm"
              title={row.isCefrEstimated ? t('estimatedLevelHint') : undefined}
              aria-label={
                row.isCefrEstimated
                  ? `${row.cefrLevel} (${t('estimatedLevelHint')})`
                  : row.cefrLevel
              }
            >
              {row.isCefrEstimated ? `~${row.cefrLevel}` : row.cefrLevel}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: 'status',
        header: t('columns.status'),
        cell: (row) => (
          <TranslationStatusBadge status={row.translationStatus} />
        ),
      },
      {
        id: 'missing',
        header: t('columns.missing'),
        className: 'hidden xl:table-cell',
        headerClassName: 'hidden xl:table-cell',
        cell: (row) =>
          row.missing.length > 0 ? (
            <span className="text-xs text-muted-foreground">
              {row.missing.map((part) => t(`missingParts.${part}`)).join(', ')}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              {t('missingNone')}
            </span>
          ),
      },
      {
        id: 'updatedAt',
        header: t('columns.updated'),
        sortField: 'updatedAt',
        cell: (row) =>
          row.updatedAt ? (
            <time
              dateTime={row.updatedAt}
              title={new Date(row.updatedAt).toLocaleString()}
              className="text-xs tabular-nums text-muted-foreground"
            >
              {new Date(row.updatedAt).toLocaleDateString()}
            </time>
          ) : (
            '—'
          ),
      },
    ],
    [locale, t],
  );

  const activeFilterCount =
    (searchState.level ? 1 : 0) +
    (searchState.status ? 1 : 0) +
    (searchState.missing ? 1 : 0);

  const filtersSlot = (
    <>
      <Select
        value={searchState.level ?? 'ALL'}
        onValueChange={(value) =>
          updateSearch({
            level: !value || value === 'ALL' ? undefined : value,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <SelectTrigger size="compact" aria-label={t('columns.level')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{t('filters.allLevels')}</SelectItem>
          {LEVELS.map((level) => (
            <SelectItem key={level} value={level}>
              {level}
            </SelectItem>
          ))}
          <SelectItem value="NONE">{t('filters.noLevel')}</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={searchState.status ?? 'ALL'}
        onValueChange={(value) =>
          updateSearch({
            status: !value || value === 'ALL' ? undefined : value,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <SelectTrigger size="compact" aria-label={t('columns.status')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{t('filters.allStatuses')}</SelectItem>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {t(`status.${status}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchState.missing ?? 'ALL'}
        onValueChange={(value) =>
          updateSearch({
            missing: !value || value === 'ALL' ? undefined : value,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <SelectTrigger size="compact" aria-label={t('columns.missing')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{t('filters.allMissing')}</SelectItem>
          {MISSING_PARTS.map((part) => (
            <SelectItem key={part} value={part}>
              {t(`missingParts.${part}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.meta.totalItems ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        actions={
          canCreate && (
            <Button
              type="button"
              size="compact"
              onClick={() => void navigate({ to: RouteEnum.VOCABULARY_NEW })}
            >
              <Icons name="plus" className="size-4" />
              {t('addWord')}
            </Button>
          )
        }
      />

      <DataTable
        items={items}
        getRowId={(row) => row.id}
        columns={columns}
        renderMobileRow={(row) => (
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <Link
                to={RouteEnum.VOCABULARY_DETAIL}
                params={{ wordId: row.id }}
                className="truncate font-medium text-foreground hover:underline"
              >
                {row.term}
              </Link>
              <TranslationStatusBadge status={row.translationStatus} />
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {row.cefrLevel
                ? `${row.isCefrEstimated ? '~' : ''}${row.cefrLevel} · `
                : ''}
              {i18nText(row.meaning, locale) ||
                i18nText(row.meaning, Locale.EN) ||
                '—'}
            </p>
          </div>
        )}
        total={total}
        page={searchState.page}
        limit={searchState.limit}
        sort={searchState.sort}
        search={searchState.search}
        filter={filterParams}
        filterKey={JSON.stringify(filterParams)}
        activeFilterCount={activeFilterCount}
        isLoading={listQuery.isLoading}
        isFetching={listQuery.isFetching}
        error={listQuery.error}
        onRetry={() => void listQuery.refetch()}
        onSearchChange={(nextSearch) =>
          updateSearch({ search: nextSearch, page: DEFAULT_TABLE_PAGE }, true)
        }
        onSortChange={(nextSort) =>
          updateSearch({ sort: nextSort, page: DEFAULT_TABLE_PAGE })
        }
        onPageChange={(nextPage) => updateSearch({ page: nextPage })}
        onLimitChange={(nextLimit) =>
          updateSearch({ limit: nextLimit, page: DEFAULT_TABLE_PAGE })
        }
        onClearFilters={() =>
          updateSearch({
            search: '',
            level: undefined,
            status: undefined,
            missing: undefined,
            folderId: undefined,
            topicId: undefined,
            page: DEFAULT_TABLE_PAGE,
          })
        }
        filtersSlot={filtersSlot}
        bulkActions={bulkActions}
        readOnly={isReadOnly}
        emptyTitle={t('emptyTitle')}
        emptyDescription={t('emptyDescription')}
        searchPlaceholder={t('searchPlaceholder')}
        selectionResetKey={selectionResetKey}
      />

      <BulkLevelDialog
        open={levelSelection !== null}
        onOpenChange={(open) => {
          if (!open) setLevelSelection(null);
        }}
        isPending={bulkLevelMutation.isPending}
        onConfirm={(level) => void handleConfirmBulkLevel(level)}
      />

      <ConfirmActionDialog
        open={deleteIds !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteIds(null);
        }}
        title={t('bulk.deleteConfirmTitle', { count: deleteIds?.length ?? 0 })}
        description={
          deleteImpact
            ? t('deleteImpactDescription', {
                learners: deleteImpact.learners,
                folders: deleteImpact.folders,
              })
            : undefined
        }
        confirmLabel={t('bulk.deleteConfirmAction', {
          count: deleteIds?.length ?? 0,
        })}
        requiredText={String(deleteIds?.length ?? '')}
        isImpactLoading={bulkImpactMutation.isPending}
        impactError={bulkImpactMutation.isError}
        impactChanged={deleteImpactChanged}
        isPending={bulkDeleteMutation.isPending}
        onConfirm={() => void handleConfirmBulkDelete()}
      />
    </div>
  );
}
