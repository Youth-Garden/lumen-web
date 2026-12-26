import { useState } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  IconButton,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import { MediaPickerDialog } from '@/features/media/components/media-picker-dialog';
import { MediaKind, MediaPreset } from '@/services/media';
import { PartOfSpeech } from '@/services/vocabulary';

import {
  createEmptyExampleDraft,
  type WordEditorDefinitionDraft,
} from '../utils/word-editor.utils';
import { TranslationStatusBadge } from './translation-status-badge';

interface DefinitionEditorCardProps {
  index: number;
  totalCount: number;
  definition: WordEditorDefinitionDraft;
  readOnly: boolean;
  onChange: (next: WordEditorDefinitionDraft) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

const POS_OPTIONS = Object.values(PartOfSpeech);

export function DefinitionEditorCard({
  index,
  totalCount,
  definition,
  readOnly,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
}: DefinitionEditorCardProps) {
  const t = useTranslations('Vocabulary');
  const [audioPicker, setAudioPicker] = useState<'us' | 'uk' | null>(null);

  const isFirst = index === 0;
  const showPronunciationSwitch = !isFirst || definition.hasOwnPronunciation;
  const hasFirstPronunciationError = isFirst && definition.hasOwnPronunciation;

  const updateExample = (
    exampleIndex: number,
    patch: Partial<WordEditorDefinitionDraft['examples'][number]>,
  ) => {
    const nextExamples = definition.examples.map((ex, idx) =>
      idx === exampleIndex ? { ...ex, ...patch } : ex,
    );
    onChange({ ...definition, examples: nextExamples });
  };

  const moveExample = (from: number, to: number) => {
    if (to < 0 || to >= definition.examples.length) return;
    const next = [...definition.examples];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange({ ...definition, examples: next });
  };

  return (
    <div className="space-y-4 border-b border-border pb-6 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            {t('editor.definitionIndex', { index: index + 1 })}
          </span>
          <TranslationStatusBadge status={definition.translationStatus} />
          {definition.reviewReason && (
            <span className="text-xs text-destructive">
              {definition.reviewReason}
            </span>
          )}
        </div>

        {!readOnly && (
          <div className="flex items-center gap-1">
            {totalCount > 1 && (
              <>
                <IconButton
                  type="button"
                  size="icon-compact"
                  disabled={index === 0}
                  aria-label={t('editor.moveUp')}
                  onClick={onMoveUp}
                >
                  <Icons name="chevron-up" className="size-4" />
                </IconButton>
                <IconButton
                  type="button"
                  size="icon-compact"
                  disabled={index === totalCount - 1}
                  aria-label={t('editor.moveDown')}
                  onClick={onMoveDown}
                >
                  <Icons name="chevron-down" className="size-4" />
                </IconButton>
                <IconButton
                  type="button"
                  size="icon-compact"
                  aria-label={t('editor.removeDefinition')}
                  onClick={onRemove}
                >
                  <Icons name="trash-2" className="size-4" />
                </IconButton>
              </>
            )}
          </div>
        )}
      </div>

      <div className="max-w-xs space-y-1.5">
        <Label>{t('editor.fields.partOfSpeech')}</Label>
        <Select
          value={definition.partOfSpeech}
          disabled={readOnly}
          onValueChange={(value) => {
            if (value) onChange({ ...definition, partOfSpeech: value });
          }}
        >
          <SelectTrigger size="compact">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {POS_OPTIONS.map((pos) => (
              <SelectItem key={pos} value={pos}>
                {pos}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>{t('editor.fields.meaningEn')}</Label>
          <Input
            size="compact"
            lang="en"
            disabled={readOnly}
            value={definition.en}
            className="text-base md:text-sm"
            onChange={(event) =>
              onChange({ ...definition, en: event.target.value })
            }
          />
          {definition.source && (
            <p className="text-xs text-muted-foreground">
              {t('editor.sourceLabel', { source: definition.source })}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>{t('editor.fields.meaningVi')}</Label>
          <Input
            size="compact"
            lang="vi"
            disabled={readOnly}
            value={definition.vi}
            className="text-base md:text-sm"
            onChange={(event) =>
              onChange({ ...definition, vi: event.target.value })
            }
          />
        </div>
      </div>

      {showPronunciationSwitch && (
        <div className="space-y-3 rounded-lg bg-muted/40 p-3">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={`own-pron-${definition.localKey}`}>
              {t('editor.ownPronunciationSwitch')}
            </Label>
            <Switch
              id={`own-pron-${definition.localKey}`}
              checked={definition.hasOwnPronunciation}
              disabled={readOnly}
              onCheckedChange={(checked) =>
                onChange({ ...definition, hasOwnPronunciation: checked })
              }
            />
          </div>

          {hasFirstPronunciationError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {t('editor.firstDefinitionPronunciationError')}
            </p>
          )}

          {definition.hasOwnPronunciation && (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('editor.fields.phoneticUs')}</Label>
                <Input
                  size="compact"
                  disabled={readOnly}
                  value={definition.phoneticUs}
                  className="font-mono text-base md:text-sm"
                  onChange={(event) =>
                    onChange({ ...definition, phoneticUs: event.target.value })
                  }
                />
                {!readOnly && (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="compact"
                      onClick={() => setAudioPicker('us')}
                    >
                      <Icons name="volume-2" className="size-3.5" />
                      {definition.audioUsUrl
                        ? t('editor.changeAudio')
                        : t('editor.chooseAudio')}
                    </Button>
                    {definition.audioUsUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="compact"
                        onClick={() =>
                          onChange({ ...definition, audioUsUrl: '' })
                        }
                      >
                        {t('editor.remove')}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>{t('editor.fields.phoneticUk')}</Label>
                <Input
                  size="compact"
                  disabled={readOnly}
                  value={definition.phoneticUk}
                  className="font-mono text-base md:text-sm"
                  onChange={(event) =>
                    onChange({ ...definition, phoneticUk: event.target.value })
                  }
                />
                {!readOnly && (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="compact"
                      onClick={() => setAudioPicker('uk')}
                    >
                      <Icons name="volume-2" className="size-3.5" />
                      {definition.audioUkUrl
                        ? t('editor.changeAudio')
                        : t('editor.chooseAudio')}
                    </Button>
                    {definition.audioUkUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="compact"
                        onClick={() =>
                          onChange({ ...definition, audioUkUrl: '' })
                        }
                      >
                        {t('editor.remove')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>{t('editor.fields.synonyms')}</Label>
          <Input
            size="compact"
            disabled={readOnly}
            value={definition.synonymsText}
            placeholder={t('editor.relationsPlaceholder')}
            className="text-base md:text-sm"
            onChange={(event) =>
              onChange({ ...definition, synonymsText: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t('editor.fields.antonyms')}</Label>
          <Input
            size="compact"
            disabled={readOnly}
            value={definition.antonymsText}
            placeholder={t('editor.relationsPlaceholder')}
            className="text-base md:text-sm"
            onChange={(event) =>
              onChange({ ...definition, antonymsText: event.target.value })
            }
          />
        </div>
      </div>

      <div className="space-y-2 pl-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">
            {t('editor.fields.examples')}
          </span>
          {!readOnly && definition.examples.length < 10 && (
            <Button
              type="button"
              variant="ghost"
              size="compact"
              onClick={() =>
                onChange({
                  ...definition,
                  examples: [...definition.examples, createEmptyExampleDraft()],
                })
              }
            >
              <Icons name="plus" className="size-3.5" />
              {t('editor.addExample')}
            </Button>
          )}
        </div>

        {definition.examples.map((example, exIndex) => (
          <div key={example.localKey} className="space-y-2 py-2">
            <div className="flex items-center justify-between gap-2">
              <TranslationStatusBadge status={example.translationStatus} />
              {!readOnly && (
                <div className="flex items-center gap-1">
                  {definition.examples.length > 1 && (
                    <>
                      <IconButton
                        type="button"
                        size="icon-compact"
                        disabled={exIndex === 0}
                        aria-label={t('editor.moveUp')}
                        onClick={() => moveExample(exIndex, exIndex - 1)}
                      >
                        <Icons name="chevron-up" className="size-3.5" />
                      </IconButton>
                      <IconButton
                        type="button"
                        size="icon-compact"
                        disabled={exIndex === definition.examples.length - 1}
                        aria-label={t('editor.moveDown')}
                        onClick={() => moveExample(exIndex, exIndex + 1)}
                      >
                        <Icons name="chevron-down" className="size-3.5" />
                      </IconButton>
                    </>
                  )}
                  <IconButton
                    type="button"
                    size="icon-compact"
                    aria-label={t('editor.removeExample')}
                    onClick={() =>
                      onChange({
                        ...definition,
                        examples: definition.examples.filter(
                          (_, idx) => idx !== exIndex,
                        ),
                      })
                    }
                  >
                    <Icons name="trash-2" className="size-3.5" />
                  </IconButton>
                </div>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Input
                size="compact"
                lang="en"
                disabled={readOnly}
                placeholder={t('editor.fields.exampleEn')}
                value={example.en}
                className="text-base md:text-sm"
                onChange={(event) =>
                  updateExample(exIndex, { en: event.target.value })
                }
              />
              <Input
                size="compact"
                lang="vi"
                disabled={readOnly}
                placeholder={t('editor.fields.exampleVi')}
                value={example.vi}
                className="text-base md:text-sm"
                onChange={(event) =>
                  updateExample(exIndex, { vi: event.target.value })
                }
              />
            </div>
          </div>
        ))}
      </div>

      <MediaPickerDialog
        open={audioPicker !== null}
        onOpenChange={(open) => {
          if (!open) setAudioPicker(null);
        }}
        kind={MediaKind.AUDIO}
        preset={MediaPreset.WORD_AUDIO}
        onSelect={(asset) => {
          if (audioPicker === 'us') {
            onChange({ ...definition, audioUsUrl: asset.url });
          } else if (audioPicker === 'uk') {
            onChange({ ...definition, audioUkUrl: asset.url });
          }
        }}
      />
    </div>
  );
}
