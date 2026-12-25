import { useState } from 'react';
import { useTranslations } from 'use-intl';

import { getApiErrorCode } from '@lumen/shared-api';
import {
  Badge,
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { MediaErrorCode, MediaKind } from '@/services/media';
import { ConfirmActionDialog } from '@/shared/components/dialogs/confirm-action-dialog';
import { Permission } from '@/shared/enums';
import { useCan } from '@/shared/hooks';

import { useDeleteMedia, useMediaDetail } from '../hooks';
import { formatBytes } from '../utils/media-presets';

interface MediaDetailSheetProps {
  assetId: string | null;
  onClose: () => void;
}

export function MediaDetailSheet({ assetId, onClose }: MediaDetailSheetProps) {
  const t = useTranslations('Media');
  const can = useCan();
  const detailQuery = useMediaDetail(assetId);
  const deleteMutation = useDeleteMedia();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inUseError, setInUseError] = useState(false);

  const asset = detailQuery.data;
  const canDelete = can(Permission.MEDIA_DELETE);

  const handleDelete = async () => {
    if (!asset) return;
    setInUseError(false);
    try {
      await deleteMutation.mutateAsync(asset.id);
      setConfirmOpen(false);
      onClose();
    } catch (error) {
      if (getApiErrorCode(error) === MediaErrorCode.IN_USE) {
        setInUseError(true);
        setConfirmOpen(false);
        void detailQuery.refetch();
      }
    }
  };

  return (
    <>
      <Sheet
        open={Boolean(assetId)}
        onOpenChange={(open) => {
          if (!open) {
            setInUseError(false);
            onClose();
          }
        }}
      >
        <SheetContent side="right" showCloseButton={false}>
          <SheetHeader className="flex-row items-center justify-between">
            <SheetTitle className="truncate">
              {asset?.fileName ?? t('detail.title')}
            </SheetTitle>
            <SheetClose />
          </SheetHeader>

          <div className="space-y-4 overflow-y-auto p-4">
            {detailQuery.isLoading ? (
              <div className="space-y-3" aria-busy="true">
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : asset ? (
              <>
                {asset.kind === MediaKind.IMAGE ? (
                  <img
                    src={asset.url}
                    alt={asset.fileName}
                    className="max-h-56 w-full rounded-lg bg-muted object-contain"
                  />
                ) : (
                  <audio controls src={asset.url} className="w-full" />
                )}

                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">
                      {t('detail.preset')}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {t(`presets.${asset.preset}`)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">
                      {t('detail.size')}
                    </dt>
                    <dd className="font-medium tabular-nums text-foreground">
                      {formatBytes(asset.bytes)}
                    </dd>
                  </div>
                  {asset.width && asset.height && (
                    <div>
                      <dt className="text-muted-foreground">
                        {t('detail.dimensions')}
                      </dt>
                      <dd className="font-medium tabular-nums text-foreground">
                        {asset.width} × {asset.height}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-muted-foreground">
                      {t('detail.mimeType')}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {asset.mimeType}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-foreground">
                      {t('detail.usagesTitle')}
                    </h3>
                    <Badge
                      variant={
                        asset.usages.length > 0 ? 'secondary' : 'outline'
                      }
                      size="sm"
                    >
                      {asset.usages.length > 0
                        ? t('filters.used')
                        : t('filters.unused')}
                    </Badge>
                  </div>

                  {inUseError && (
                    <p role="alert" className="text-xs text-destructive">
                      {t('errors.inUse')}
                    </p>
                  )}

                  {asset.usages.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      {t('detail.noUsages')}
                    </p>
                  ) : (
                    <ul className="divide-y divide-border text-xs">
                      {asset.usages.map((usage) => (
                        <li
                          key={`${usage.type}-${usage.id}`}
                          className="flex items-center justify-between gap-2 py-1.5"
                        >
                          <span className="truncate font-medium text-foreground">
                            {usage.label}
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            {usage.type}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {canDelete && (
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="destructive"
                      size="compact"
                      disabled={asset.usages.length > 0}
                      onClick={() => setConfirmOpen(true)}
                    >
                      <Icons name="trash-2" className="size-4" />
                      {t('detail.deleteButton')}
                    </Button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('detail.deleteConfirmTitle')}
        description={t('detail.deleteConfirmDescription', {
          fileName: asset?.fileName ?? '',
        })}
        confirmLabel={t('detail.deleteButton')}
        isPending={deleteMutation.isPending}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}
