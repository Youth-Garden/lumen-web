import { useTranslations } from 'use-intl';

import {
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';

import {
  TABLE_PAGE_SIZES,
  type TablePageSize,
} from '@/shared/utils/table-search';

interface DataTablePaginationProps {
  page: number;
  limit: TablePageSize;
  total: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: TablePageSize) => void;
}

export function DataTablePagination({
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
}: DataTablePaginationProps) {
  const t = useTranslations('Table');

  if (total <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-muted-foreground">
      <span className="tabular-nums">
        {t('rangeSummary', { from, to, total })}
      </span>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <span>{t('rowsPerPage')}</span>
          <Select
            value={String(limit)}
            onValueChange={(value) => {
              const nextLimit = Number(value) as TablePageSize;
              if (TABLE_PAGE_SIZES.includes(nextLimit)) {
                onLimitChange(nextLimit);
              }
            }}
          >
            <SelectTrigger size="compact" aria-label={t('rowsPerPage')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TABLE_PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          labels={{
            navigation: t('paginationNav'),
            previous: t('previousPage'),
            next: t('nextPage'),
            page: (targetPage) => t('goToPage', { page: targetPage }),
          }}
        />
      </div>
    </div>
  );
}
