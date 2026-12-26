import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { getApiErrorCode } from '@lumen/shared-api';
import {
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import {
  MediaErrorCode,
  MediaKind,
  MediaPreset,
  mediaKeys,
  mediaService,
  type MediaAsset,
} from '@/services/media';
import { useAccess } from '@/shared/hooks';

import {
  formatBytes,
  getAllowedMediaPresets,
  getPresetAcceptAttribute,
} from '../utils/media-presets';

interface UploadItem {
  id: string;
  file: File;
  preset: MediaPreset;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  errorText?: string;
}

interface MediaUploadPanelProps {
  kind?: MediaKind;
  /** When set (e.g. inside MediaPickerDialog), the preset is fixed and no selector is shown. */
  fixedPreset?: MediaPreset;
  onUploaded?: (asset: MediaAsset) => void;
}

export function MediaUploadPanel({
  kind,
  fixedPreset,
  onUploaded,
}: MediaUploadPanelProps) {
  const t = useTranslations('Media');
  const queryClient = useQueryClient();
  const { data: access } = useAccess();
  const permissions = new Set(access?.permissions ?? []);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const presetTriggerRef = useRef<HTMLButtonElement | null>(null);

  const allowedPresets = fixedPreset
    ? [fixedPreset]
    : getAllowedMediaPresets(permissions, kind);

  const singlePreset = allowedPresets.length === 1 ? allowedPresets[0] : null;
  const [selectedPreset, setSelectedPreset] = useState<MediaPreset | ''>('');
  const [presetError, setPresetError] = useState(false);
  const [queue, setQueue] = useState<UploadItem[]>([]);

  if (allowedPresets.length === 0) return null;

  const activePreset = fixedPreset ?? singlePreset ?? selectedPreset;

  const resolveErrorText = (error: unknown): string => {
    const code = getApiErrorCode(error);
    if (code === MediaErrorCode.INVALID_FILE) return t('errors.invalidFile');
    if (code === MediaErrorCode.TOO_LARGE) return t('errors.tooLarge');
    return t('errors.uploadFailed');
  };

  const uploadSingleFile = async (item: UploadItem) => {
    setQueue((prev) =>
      prev.map((entry) =>
        entry.id === item.id
          ? { ...entry, status: 'uploading', progress: 0, errorText: undefined }
          : entry,
      ),
    );

    try {
      const response = await mediaService.uploadMedia(
        item.file,
        item.preset,
        (percent) => {
          setQueue((prev) =>
            prev.map((entry) =>
              entry.id === item.id ? { ...entry, progress: percent } : entry,
            ),
          );
        },
      );

      setQueue((prev) =>
        prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: 'done', progress: 100 }
            : entry,
        ),
      );
      queryClient.invalidateQueries({ queryKey: mediaKeys.lists() });
      onUploaded?.(response.data);
    } catch (error) {
      setQueue((prev) =>
        prev.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                status: 'error',
                errorText: resolveErrorText(error),
              }
            : entry,
        ),
      );
    }
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    if (!activePreset) {
      setPresetError(true);
      presetTriggerRef.current?.focus();
      return;
    }

    setPresetError(false);
    const items: UploadItem[] = Array.from(fileList).map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      preset: activePreset,
      status: 'uploading',
      progress: 0,
    }));

    setQueue((prev) => [...items, ...prev]);
    for (const item of items) {
      void uploadSingleFile(item);
    }
  };

  const handleOpenPicker = () => {
    if (!activePreset) {
      setPresetError(true);
      presetTriggerRef.current?.focus();
      return;
    }
    setPresetError(false);
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      {!fixedPreset && (
        <div className="space-y-1.5">
          <Label htmlFor="media-preset-select">
            {t('upload.purposeLabel')}
          </Label>
          {singlePreset ? (
            <p className="text-sm font-medium text-foreground">
              {t(`presets.${singlePreset}`)}
            </p>
          ) : (
            <div className="max-w-xs space-y-1">
              <Select
                value={selectedPreset || null}
                onValueChange={(value) => {
                  setSelectedPreset((value as MediaPreset) ?? '');
                  setPresetError(false);
                }}
              >
                <SelectTrigger
                  ref={presetTriggerRef}
                  id="media-preset-select"
                  size="compact"
                  aria-invalid={presetError}
                >
                  <SelectValue placeholder={t('upload.purposePlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {allowedPresets.map((preset) => (
                    <SelectItem key={preset} value={preset}>
                      {t(`presets.${preset}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {presetError && (
                <p role="alert" className="text-xs text-destructive">
                  {t('upload.purposeRequired')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenPicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleOpenPicker();
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          handleFiles(event.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border px-4 py-6 text-center transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Icons
          name="upload"
          aria-hidden="true"
          className="size-5 text-muted-foreground"
        />
        <p className="text-sm font-medium text-foreground">
          {t('upload.dropPrompt')}
        </p>
        <p className="text-xs text-muted-foreground">{t('upload.dropHint')}</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={getPresetAcceptAttribute(activePreset)}
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {queue.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {queue.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {item.file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(item.file.size)}
                  {item.status === 'uploading' ? ` · ${item.progress}%` : ''}
                  {item.status === 'done' ? ` · ${t('upload.done')}` : ''}
                </p>
                {item.errorText && (
                  <p role="alert" className="text-xs text-destructive">
                    {item.errorText}
                  </p>
                )}
              </div>

              {item.status === 'error' && (
                <Button
                  type="button"
                  variant="outline"
                  size="compact"
                  onClick={() => void uploadSingleFile(item)}
                >
                  <Icons name="refresh-cw" className="size-3.5" />
                  {t('upload.retry')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
