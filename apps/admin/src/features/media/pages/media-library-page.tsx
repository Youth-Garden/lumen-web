import { useRef, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { MediaKind, type MediaAsset } from '@/services/media';
import { DataTablePagination } from '@/shared/components/data-table/data-table-pagination';
import { DataTableToolbar } from '@/shared/components/data-table/data-table-toolbar';
import { PageHeader } from '@/shared/components/page-header';
import { Permission, RouteEnum } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import {
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';

import { MediaDetailSheet } from '../components/media-detail-sheet';
import { MediaUploadPanel } from '../components/media-upload-panel';
import { useMediaList } from '../hooks';
import { formatBytes } from '../utils/media-presets';

export interface MediaSearchState {
  kind: MediaKind;
  search: string;
  used?: 'true' | 'false';
  sort?: string;
  page: number;
  limit: TablePageSize;
}

export function MediaLibraryPage() {
  const t = useTranslations('Media');
  const tError = useTranslations('Error');
  const can = useCan();
  usePageTitle(t('title'));

  const searchState = useSearch({ from: '/staff/media' });
  const navigate = useNavigate();

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const updateSearch = (patch: Partial<MediaSearchState>, replace = false) => {
    void navigate({
      to: RouteEnum.MEDIA,
      search: {
        ...searchState,
        ...patch,
      },
      replace,
    });
  };

  const listQuery = useMediaList({
    kind: searchState.kind,
    search: searchState.search || undefined,
    used:
      searchState.used === 'true'
        ? true
        : searchState.used === 'false'
          ? false
          : undefined,
    sort: searchState.sort,
    page: searchState.page,
    limit: searchState.limit,
  });

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.meta.totalItems ?? 0;
  const activeFilterCount =
    (searchState.used ? 1 : 0) + (searchState.sort ? 1 : 0);
  const canUpload = can(Permission.MEDIA_UPLOAD);

  const handleToggleAudio = (asset: MediaAsset) => {
    if (playingId === asset.id && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(asset.url);
    audioRef.current = audio;
    setPlayingId(asset.id);
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    void audio.play().catch(() => setPlayingId(null));
  };

  const filtersSlot = (
    <>
      <Select
        value={searchState.used ?? 'all'}
        onValueChange={(value) =>
          updateSearch({
            used: value === 'all' ? undefined : (value as 'true' | 'false'),
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <SelectTrigger size="compact" aria-label={t('filters.usageLabel')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('filters.allUsage')}</SelectItem>
          <SelectItem value="true">{t('filters.used')}</SelectItem>
          <SelectItem value="false">{t('filters.unused')}</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={searchState.sort ?? '-createdAt'}
        onValueChange={(value) =>
          updateSearch({
            sort: !value || value === '-createdAt' ? undefined : value,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <SelectTrigger size="compact" aria-label={t('filters.sortLabel')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="-createdAt">{t('filters.sortNewest')}</SelectItem>
          <SelectItem value="createdAt">{t('filters.sortOldest')}</SelectItem>
          <SelectItem value="-bytes">{t('filters.sortLargest')}</SelectItem>
          <SelectItem value="bytes">{t('filters.sortSmallest')}</SelectItem>
        </SelectContent>
      </Select>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} />

      {canUpload && <MediaUploadPanel kind={searchState.kind} />}

      <Tabs
        value={searchState.kind}
        onValueChange={(value) =>
          updateSearch({
            kind: value as MediaKind,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      >
        <TabsList>
          <TabsTrigger value={MediaKind.IMAGE}>{t('tabs.images')}</TabsTrigger>
          <TabsTrigger value={MediaKind.AUDIO}>{t('tabs.audio')}</TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTableToolbar
        search={searchState.search}
        searchPlaceholder={t('searchPlaceholder')}
        onSearchChange={(nextSearch) =>
          updateSearch({ search: nextSearch, page: DEFAULT_TABLE_PAGE }, true)
        }
        filtersSlot={filtersSlot}
        activeFilterCount={activeFilterCount}
        onClearFilters={() =>
          updateSearch({
            search: '',
            used: undefined,
            sort: undefined,
            page: DEFAULT_TABLE_PAGE,
          })
        }
      />

      {listQuery.error && !listQuery.isLoading ? (
        <EmptyState
          role="alert"
          icon="alert-circle"
          title={tError('loadFailedTitle')}
          description={tError('loadFailedDescription')}
          action={
            <Button
              variant="secondary"
              size="compact"
              onClick={() => void listQuery.refetch()}
            >
              <Icons name="refresh-cw" className="size-4" />
              {tError('tryAgain')}
            </Button>
          }
        />
      ) : listQuery.isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton key={index} className="aspect-square w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={searchState.kind === MediaKind.AUDIO ? 'volume-2' : 'image'}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
        />
      ) : searchState.kind === MediaKind.IMAGE ? (
        <div
          className={`grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 ${
            listQuery.isFetching ? 'opacity-60 transition-opacity' : ''
          }`}
        >
          {items.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => setSelectedAssetId(asset.id)}
              className="flex flex-col overflow-hidden rounded-xl border border-border text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={asset.url}
                alt={asset.fileName}
                className="aspect-square w-full bg-muted object-cover"
              />
              <div className="space-y-1 p-2.5">
                <p className="truncate text-xs font-medium text-foreground">
                  {asset.fileName}
                </p>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="tabular-nums">
                    {formatBytes(asset.bytes)}
                  </span>
                  <Badge
                    variant={asset.isUsed ? 'secondary' : 'outline'}
                    size="sm"
                  >
                    {asset.isUsed ? t('filters.used') : t('filters.unused')}
                  </Badge>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div
          className={
            listQuery.isFetching ? 'opacity-60 transition-opacity' : ''
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12" />
                <TableHead>{t('columns.fileName')}</TableHead>
                <TableHead>{t('columns.size')}</TableHead>
                <TableHead>{t('columns.status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((asset) => (
                <TableRow key={asset.id} className="hover:bg-muted/50">
                  <TableCell>
                    <IconButton
                      type="button"
                      size="icon-compact"
                      aria-label={
                        playingId === asset.id
                          ? t('audio.pause')
                          : t('audio.play')
                      }
                      onClick={() => handleToggleAudio(asset)}
                    >
                      <Icons
                        name={playingId === asset.id ? 'pause' : 'play'}
                        className="size-4"
                      />
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      className="text-left text-sm font-medium text-foreground hover:underline"
                      onClick={() => setSelectedAssetId(asset.id)}
                    >
                      {asset.fileName}
                    </button>
                  </TableCell>
                  <TableCell className="text-xs tabular-nums text-muted-foreground">
                    {formatBytes(asset.bytes)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={asset.isUsed ? 'secondary' : 'outline'}
                      size="sm"
                    >
                      {asset.isUsed ? t('filters.used') : t('filters.unused')}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <DataTablePagination
        page={searchState.page}
        limit={searchState.limit}
        total={total}
        onPageChange={(nextPage) => updateSearch({ page: nextPage })}
        onLimitChange={(nextLimit) =>
          updateSearch({ limit: nextLimit, page: DEFAULT_TABLE_PAGE })
        }
      />

      <MediaDetailSheet
        assetId={selectedAssetId}
        onClose={() => setSelectedAssetId(null)}
      />
    </div>
  );
}
