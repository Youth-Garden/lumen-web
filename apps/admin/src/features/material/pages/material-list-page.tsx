import { useMemo } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

import {
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { i18nText, Locale } from '@lumen/utils';

import { TranslationStatusBadge } from '@/features/vocabulary/components/translation-status-badge';
import type {
  AdminMaterialListParams,
  AdminMaterialRow,
} from '@/services/material';
import { CefrLevel, TranslationStatus } from '@/services/vocabulary';
import { DataTable } from '@/shared/components/data-table/data-table';
import type { DataTableColumn } from '@/shared/components/data-table/data-table.types';
import { PageHeader } from '@/shared/components/page-header';
import { Permission, RouteEnum } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import {
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';
import { useLanguageStore } from '@/store';

import { useAdminMaterials } from '../hooks';

export interface MaterialSearchState {
  search: string;
  level?: string;
  status?: string;
  sort?: string;
  page: number;
  limit: TablePageSize;
}

const LEVELS = Object.values(CefrLevel);
const STATUSES = [
  TranslationStatus.AI_UNREVIEWED,
  TranslationStatus.HUMAN_REVIEWED,
  TranslationStatus.SOURCED,
];

export function MaterialListPage() {
  const t = useTranslations('Material');
  const tVocab = useTranslations('Vocabulary');
  const locale = useLanguageStore((state) => state.locale);
  const can = useCan();
  usePageTitle(t('title'));

  const searchState = useSearch({ from: '/staff/materials' });
  const navigate = useNavigate();

  const filterParams: AdminMaterialListParams = useMemo(
    () => ({
      search: searchState.search || undefined,
      level: searchState.level ? [searchState.level] : undefined,
      status: searchState.status ? [searchState.status] : undefined,
    }),
    [searchState],
  );

  const listQuery = useAdminMaterials({
    ...filterParams,
    sort: searchState.sort,
    page: searchState.page,
    limit: searchState.limit,
  });

  const updateSearch = (
    patch: Partial<MaterialSearchState>,
    replace = false,
  ) => {
    void navigate({
      to: RouteEnum.MATERIALS,
      search: {
        ...searchState,
        ...patch,
      },
      replace,
    });
  };

  const columns: DataTableColumn<AdminMaterialRow>[] = useMemo(
    () => [
      {
        id: 'title',
        header: t('columns.title'),
        sortField: 'title',
        cell: (row) => (
          <Link
            to={RouteEnum.MATERIAL_DETAIL}
            params={{ materialId: row.id }}
            className="font-medium text-foreground hover:underline"
          >
            {i18nText(row.title, locale) || i18nText(row.title, Locale.EN)}
          </Link>
        ),
      },
      {
        id: 'level',
        header: t('columns.level'),
        sortField: 'level',
        cell: (row) =>
          row.level ? (
            <Badge variant="subtle" size="sm">
              {row.level}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: 'sentences',
        header: t('columns.sentences'),
        cell: (row) => (
          <span className="text-sm tabular-nums text-muted-foreground">
            {row.sentenceCount}
          </span>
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
    (searchState.level ? 1 : 0) + (searchState.status ? 1 : 0);
  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.meta.totalItems ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} />

      <DataTable
        items={items}
        getRowId={(row) => row.id}
        columns={columns}
        renderMobileRow={(row) => (
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <Link
                to={RouteEnum.MATERIAL_DETAIL}
                params={{ materialId: row.id }}
                className="truncate font-medium text-foreground hover:underline"
              >
                {i18nText(row.title, locale) || i18nText(row.title, Locale.EN)}
              </Link>
              <TranslationStatusBadge status={row.translationStatus} />
            </div>
            <p className="text-xs text-muted-foreground">
              {row.level ? `${row.level} · ` : ''}
              {t('sentenceCount', { count: row.sentenceCount })}
            </p>
          </div>
        )}
        total={total}
        page={searchState.page}
        limit={searchState.limit}
        sort={searchState.sort}
        search={searchState.search}
        searchPlaceholder={t('searchPlaceholder')}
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
            page: DEFAULT_TABLE_PAGE,
          })
        }
        filtersSlot={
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
                <SelectItem value="ALL">
                  {tVocab('filters.allLevels')}
                </SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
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
                <SelectItem value="ALL">
                  {tVocab('filters.allStatuses')}
                </SelectItem>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {tVocab(`status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        readOnly={!can(Permission.MATERIAL_UPDATE)}
        emptyTitle={t('emptyTitle')}
        emptyDescription={t('emptyDescription')}
      />
    </div>
  );
}
