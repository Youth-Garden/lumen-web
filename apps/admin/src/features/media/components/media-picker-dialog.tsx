import { useState } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  Skeleton,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { MediaKind, MediaPreset, type MediaAsset } from '@/services/media';
import { DataTablePagination } from '@/shared/components/data-table/data-table-pagination';
import {
  DEFAULT_TABLE_LIMIT,
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';

import { useMediaList } from '../hooks';
import { formatBytes } from '../utils/media-presets';
import { MediaUploadPanel } from './media-upload-panel';

export interface MediaPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: MediaKind;
  preset: MediaPreset;
  onSelect: (asset: MediaAsset) => void;
}

export function MediaPickerDialog({
  open,
  onOpenChange,
  kind,
  preset,
  onSelect,
}: MediaPickerDialogProps) {
  const t = useTranslations('Media');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(DEFAULT_TABLE_PAGE);
  const [limit, setLimit] = useState<TablePageSize>(DEFAULT_TABLE_LIMIT);

  const listQuery = useMediaList(
    {
      kind,
      search: search.trim() || undefined,
      page,
      limit,
    },
    open,
  );

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.meta.totalItems ?? 0;

  const handleChoose = (asset: MediaAsset) => {
    onSelect(asset);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {kind === MediaKind.AUDIO
              ? t('picker.titleAudio')
              : t('picker.titleImage')}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          <MediaUploadPanel
            kind={kind}
            fixedPreset={preset}
            onUploaded={handleChoose}
          />

          <div className="relative max-w-xs">
            <Icons
              name="search"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              size="compact"
              value={search}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="pl-9 text-base md:text-sm"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(DEFAULT_TABLE_PAGE);
              }}
            />
          </div>

          {listQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="aspect-square w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={kind === MediaKind.AUDIO ? 'volume-2' : 'image'}
              title={t('emptyTitle')}
              description={t('emptyDescription')}
            />
          ) : kind === MediaKind.IMAGE ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handleChoose(asset)}
                  className="flex flex-col overflow-hidden rounded-lg border border-border text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={asset.url}
                    alt={asset.fileName}
                    className="aspect-square w-full bg-muted object-cover"
                  />
                  <div className="p-2">
                    <p className="truncate text-xs font-medium text-foreground">
                      {asset.fileName}
                    </p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatBytes(asset.bytes)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {items.map((asset) => (
                <li
                  key={asset.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">
                      {asset.fileName}
                    </p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatBytes(asset.bytes)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="compact"
                    onClick={() => handleChoose(asset)}
                  >
                    {t('picker.select')}
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <DataTablePagination
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(DEFAULT_TABLE_PAGE);
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
