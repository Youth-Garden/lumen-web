'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import {
  hasDefinitionPronunciation,
  PronunciationAccent,
  type VocabularyWord,
} from '@/services/vocabulary';
import { usePronunciation } from '@/shared/hooks';

interface WordPronunciationButtonsProps {
  word: VocabularyWord;
}

export function WordPronunciationButtons({
  word,
}: WordPronunciationButtonsProps) {
  const t = useTranslations('Vocabulary.Folders');
  const { playPronunciation, failedAudioUrl } = usePronunciation();
  const strictAudio = hasDefinitionPronunciation(word);

  const usAudioUrl = word.audioUsUrl || word.audioUrl || null;
  const ukAudioUrl = word.audioUkUrl || null;
  const usPhonetic = word.phoneticUs || word.phonetic || '';
  const ukPhonetic = strictAudio
    ? word.phoneticUk || ''
    : word.phoneticUk || word.phonetic || '';

  const usFailed =
    strictAudio && Boolean(usAudioUrl) && failedAudioUrl === usAudioUrl;
  const ukFailed =
    strictAudio && Boolean(ukAudioUrl) && failedAudioUrl === ukAudioUrl;

  return (
    <div className="flex flex-col gap-1">
      {!strictAudio || usAudioUrl ? (
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() =>
            playPronunciation({
              term: word.term,
              audioUrl: word.audioUrl ?? undefined,
              audioUsUrl: word.audioUsUrl ?? undefined,
              accent: PronunciationAccent.US,
              allowSpeechFallback: !strictAudio,
            })
          }
          className="justify-start gap-2 h-8 px-2 text-muted-foreground hover:text-foreground"
        >
          <Icons
            name="volume-2"
            className="h-4 w-4 text-primary-strong shrink-0"
          />
          <span className="font-bold text-xs text-foreground/80">US</span>
          <span className="font-sans text-sm">{usPhonetic}</span>
          {usFailed && (
            <span className="text-xs text-destructive">
              {t('audioLoadFailed')}
            </span>
          )}
        </Button>
      ) : usPhonetic ? (
        <div className="inline-flex items-center gap-2 h-8 px-2 text-muted-foreground">
          <span className="font-bold text-xs text-foreground/80">US</span>
          <span className="font-sans text-sm">{usPhonetic}</span>
        </div>
      ) : null}

      {!strictAudio || ukAudioUrl ? (
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() =>
            playPronunciation({
              term: word.term,
              audioUkUrl: word.audioUkUrl ?? undefined,
              accent: PronunciationAccent.UK,
              allowSpeechFallback: !strictAudio,
            })
          }
          className="justify-start gap-2 h-8 px-2 text-muted-foreground hover:text-foreground"
        >
          <Icons name="volume-2" className="h-4 w-4 text-sky-500 shrink-0" />
          <span className="font-bold text-xs text-foreground/80">UK</span>
          <span className="font-sans text-sm">{ukPhonetic}</span>
          {ukFailed && (
            <span className="text-xs text-destructive">
              {t('audioLoadFailed')}
            </span>
          )}
        </Button>
      ) : ukPhonetic ? (
        <div className="inline-flex items-center gap-2 h-8 px-2 text-muted-foreground">
          <span className="font-bold text-xs text-foreground/80">UK</span>
          <span className="font-sans text-sm">{ukPhonetic}</span>
        </div>
      ) : null}
    </div>
  );
}
