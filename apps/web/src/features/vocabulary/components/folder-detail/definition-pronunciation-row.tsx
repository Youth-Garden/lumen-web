'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import {
  PronunciationAccent,
  type DefinitionPronunciation,
} from '@/services/vocabulary';
import { usePronunciation } from '@/shared/hooks';

interface DefinitionPronunciationRowProps {
  term: string;
  pronunciation: DefinitionPronunciation | null;
  centered?: boolean;
}

const formatPhonetic = (phonetic: string | null): string =>
  phonetic ? `/${phonetic.replace(/^\/|\/$/g, '')}/` : '';

export function DefinitionPronunciationRow({
  term,
  pronunciation,
  centered = false,
}: DefinitionPronunciationRowProps) {
  const t = useTranslations('Vocabulary.Folders');
  const { playPronunciation, failedAudioUrl } = usePronunciation();

  if (!pronunciation) return null;

  const accents = [
    {
      accent: PronunciationAccent.US,
      label: 'US',
      phonetic: pronunciation.phoneticUs,
      audioUrl: pronunciation.audioUsUrl,
      iconClassName: 'h-3.5 w-3.5 text-primary-strong shrink-0',
    },
    {
      accent: PronunciationAccent.UK,
      label: 'UK',
      phonetic: pronunciation.phoneticUk,
      audioUrl: pronunciation.audioUkUrl,
      iconClassName: 'h-3.5 w-3.5 text-sky-500 shrink-0',
    },
  ].filter((entry) => Boolean(entry.phonetic || entry.audioUrl));

  if (accents.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${centered ? 'justify-center' : ''}`}
      onClick={(event) => event.stopPropagation()}
    >
      {accents.map((entry) => {
        const formattedPhonetic = formatPhonetic(entry.phonetic);
        const isFailed =
          Boolean(entry.audioUrl) && failedAudioUrl === entry.audioUrl;

        if (!entry.audioUrl) {
          return (
            <span
              key={entry.accent}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <span className="font-bold text-foreground/80">
                {entry.label}
              </span>
              <span className="font-mono">{formattedPhonetic}</span>
            </span>
          );
        }

        return (
          <Button
            key={entry.accent}
            variant="ghost"
            size="sm"
            type="button"
            onClick={() =>
              playPronunciation({
                term,
                audioUsUrl:
                  entry.accent === PronunciationAccent.US
                    ? entry.audioUrl || undefined
                    : undefined,
                audioUkUrl:
                  entry.accent === PronunciationAccent.UK
                    ? entry.audioUrl || undefined
                    : undefined,
                accent: entry.accent,
                allowSpeechFallback: false,
              })
            }
          >
            <Icons name="volume-2" className={entry.iconClassName} />
            <span className="font-bold text-xs text-foreground/80">
              {entry.label}
            </span>
            {formattedPhonetic && (
              <span className="font-mono text-xs text-muted-foreground">
                {formattedPhonetic}
              </span>
            )}
            {isFailed && (
              <span className="text-xs text-destructive">
                {t('audioLoadFailed')}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
