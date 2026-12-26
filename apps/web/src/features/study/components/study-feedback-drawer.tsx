'use client';

import type { StudyFeedbackState } from '@/features/study/types/study.types';
import { WordDetailTrigger } from '@/features/vocabulary/components/word-detail-trigger';
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { PortalProps } from '@lumen/uikit/portal';
import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

export interface StudyFeedbackDrawerData {
  feedback: StudyFeedbackState;
  onContinue: () => void;
  onUndoRetype?: () => void;
}

export function StudyFeedbackDrawer({
  isOpen,
  onDismiss,
  data,
}: PortalProps<StudyFeedbackDrawerData>) {
  const t = useTranslations('Vocabulary.Study');
  const feedback = data?.feedback;
  const onContinue = data?.onContinue;
  const onUndoRetype = data?.onUndoRetype;

  if (!feedback) return null;

  const isCorrect = feedback.isCorrect;

  const handleContinue = () => {
    onContinue?.();
    onDismiss?.();
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleContinue();
        }
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="w-full max-w-2xl mx-auto rounded-t-3xl p-5 sm:p-6 pointer-events-auto gap-0"
      >
        <SheetTitle className="sr-only">
          {isCorrect ? t('correctTitle') : t('incorrectTitle')}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {feedback.card.term}
        </SheetDescription>

        <div className="space-y-4">
          <div
            className={cn(
              'flex items-center gap-1.5',
              isCorrect ? 'text-success' : 'text-destructive',
            )}
          >
            <Icons
              name={isCorrect ? 'check' : 'close'}
              className="w-5 h-5 stroke-[3] shrink-0"
            />
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
              {isCorrect ? t('correctTitle') : t('incorrectTitle')}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0 flex-1">
              {!isCorrect && (
                <p className="text-xs font-semibold text-muted-foreground">
                  {t('correctAnswerLabel')}{' '}
                  <span className="text-success font-bold underline underline-offset-2">
                    {feedback.correctAnswer}
                  </span>
                </p>
              )}

              <WordDetailTrigger
                word={feedback.card}
                className="text-base sm:text-lg font-extrabold text-foreground truncate max-w-full block"
              />

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {feedback.partOfSpeech && (
                  <span className="italic mr-1">({feedback.partOfSpeech})</span>
                )}
                {feedback.meaning}
              </p>
            </div>

            {feedback.imageUrl && (
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-muted shrink-0">
                <Image
                  src={feedback.imageUrl}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          <div className="pt-1 flex flex-col sm:flex-row gap-2">
            {!isCorrect && feedback.canUndoRetype && onUndoRetype && (
              <Button
                variant="secondary"
                size="lg"
                type="button"
                onClick={() => {
                  onDismiss?.();
                  onUndoRetype();
                }}
                className="w-full sm:w-auto"
              >
                {t('undoAndRetype')}
              </Button>
            )}
            <Button
              variant="default"
              size="lg"
              onClick={handleContinue}
              className="w-full flex-1 font-bold cursor-pointer"
            >
              <span>{t('continueSpace')}</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
