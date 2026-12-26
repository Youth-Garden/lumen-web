import { useState } from 'react';
import { useTranslations } from 'use-intl';

import { Button, Label } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { MediaPickerDialog } from '@/features/media/components/media-picker-dialog';
import { MediaKind, MediaPreset } from '@/services/media';

interface WordMediaSectionProps {
  imageUrl: string;
  audioUsUrl: string;
  audioUkUrl: string;
  readOnly: boolean;
  onChangeImageUrl: (url: string) => void;
  onChangeAudioUsUrl: (url: string) => void;
  onChangeAudioUkUrl: (url: string) => void;
}

type ActivePicker = 'image' | 'audioUs' | 'audioUk' | null;

export function WordMediaSection({
  imageUrl,
  audioUsUrl,
  audioUkUrl,
  readOnly,
  onChangeImageUrl,
  onChangeAudioUsUrl,
  onChangeAudioUkUrl,
}: WordMediaSectionProps) {
  const t = useTranslations('Vocabulary');
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold text-foreground">
        {t('editor.sections.media')}
      </h2>

      <div className="space-y-2">
        <Label>{t('editor.fields.image')}</Label>
        <div className="flex flex-wrap items-center gap-3">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              className="size-20 rounded-lg border border-border bg-muted object-cover"
            />
          ) : (
            <span className="text-xs text-muted-foreground">
              {t('editor.noFileSelected')}
            </span>
          )}
          {!readOnly && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="compact"
                onClick={() => setActivePicker('image')}
              >
                <Icons name="image" className="size-4" />
                {t('editor.chooseImage')}
              </Button>
              {imageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => onChangeImageUrl('')}
                >
                  {t('editor.remove')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>{t('editor.fields.audioUs')}</Label>
          {audioUsUrl ? (
            <audio controls src={audioUsUrl} className="w-full" />
          ) : (
            <p className="text-xs text-muted-foreground">
              {t('editor.noFileSelected')}
            </p>
          )}
          {!readOnly && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="compact"
                onClick={() => setActivePicker('audioUs')}
              >
                <Icons name="volume-2" className="size-4" />
                {t('editor.chooseAudio')}
              </Button>
              {audioUsUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => onChangeAudioUsUrl('')}
                >
                  {t('editor.remove')}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label>{t('editor.fields.audioUk')}</Label>
          {audioUkUrl ? (
            <audio controls src={audioUkUrl} className="w-full" />
          ) : (
            <p className="text-xs text-muted-foreground">
              {t('editor.noFileSelected')}
            </p>
          )}
          {!readOnly && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="compact"
                onClick={() => setActivePicker('audioUk')}
              >
                <Icons name="volume-2" className="size-4" />
                {t('editor.chooseAudio')}
              </Button>
              {audioUkUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => onChangeAudioUkUrl('')}
                >
                  {t('editor.remove')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <MediaPickerDialog
        open={activePicker !== null}
        onOpenChange={(open) => {
          if (!open) setActivePicker(null);
        }}
        kind={activePicker === 'image' ? MediaKind.IMAGE : MediaKind.AUDIO}
        preset={
          activePicker === 'image'
            ? MediaPreset.WORD_IMAGE
            : MediaPreset.WORD_AUDIO
        }
        onSelect={(asset) => {
          if (activePicker === 'image') onChangeImageUrl(asset.url);
          if (activePicker === 'audioUs') onChangeAudioUsUrl(asset.url);
          if (activePicker === 'audioUk') onChangeAudioUkUrl(asset.url);
        }}
      />
    </section>
  );
}
