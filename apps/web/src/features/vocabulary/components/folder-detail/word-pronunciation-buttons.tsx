'use client';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import {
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
  const { playPronunciation } = usePronunciation();

  return (
    <div className="flex flex-col gap-1">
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
          })
        }
        className="justify-start gap-2 h-8 px-2 text-muted-foreground hover:text-foreground"
      >
        <Icons
          name="volume-2"
          className="h-4 w-4 text-primary-strong shrink-0"
        />
        <span className="font-bold text-xs text-foreground/80">US</span>
        <span className="font-sans text-sm">
          {word.phoneticUs || word.phonetic || ''}
        </span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        type="button"
        onClick={() =>
          playPronunciation({
            term: word.term,
            audioUkUrl: word.audioUkUrl ?? undefined,
            accent: PronunciationAccent.UK,
          })
        }
        className="justify-start gap-2 h-8 px-2 text-muted-foreground hover:text-foreground"
      >
        <Icons name="volume-2" className="h-4 w-4 text-sky-500 shrink-0" />
        <span className="font-bold text-xs text-foreground/80">UK</span>
        <span className="font-sans text-sm">
          {word.phoneticUk || word.phonetic || ''}
        </span>
      </Button>
    </div>
  );
}
