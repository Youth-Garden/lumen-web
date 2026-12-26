'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { StudyChoiceMeaning } from '@/features/study/components/study-choice-meaning';
import { StudyChoiceTerm } from '@/features/study/components/study-choice-term';
import { StudyCompleted } from '@/features/study/components/study-completed';
import {
  StudyConfirmExitDialog,
  type StudyConfirmExitData,
} from '@/features/study/components/study-confirm-exit-dialog';
import { StudyFlashcard } from '@/features/study/components/study-flashcard';
import { StudyHeader } from '@/features/study/components/study-header';
import {
  StudyLimitView,
  type StudyMoreAction,
} from '@/features/study/components/study-limit-view';
import { StudyRatingBar } from '@/features/study/components/study-rating-bar';
import { StudySettingsDialog } from '@/features/study/components/study-settings-dialog';
import { StudyStatusLine } from '@/features/study/components/study-status-line';
import { StudyTyping } from '@/features/study/components/study-typing';
import { useBlockBrowserBack, useStudySession } from '@/features/study/hooks';
import {
  StudyExerciseType,
  StudySessionMode,
} from '@/features/study/types/study.types';
import { MasteryFlowerBadge } from '@/features/vocabulary/components/mastery/mastery-flower-badge';
import {
  MasteryFlowerDialog,
  type MasteryFlowerDialogData,
} from '@/features/vocabulary/components/mastery/mastery-flower-dialog';
import { WordDetailSheet } from '@/features/vocabulary/components/folder-detail/word-detail-sheet';
import {
  studyService,
  studyWordToVocabularyWord,
  type StudyQueueSummary,
} from '@/services/study';
import type { VocabularyWord } from '@/services/vocabulary';
import { useToggle, useUnmount } from '@lumen/hooks';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@lumen/uikit/components';
import {
  PortalProps,
  useCloseAllPortals,
  usePortal,
} from '@lumen/uikit/portal';

export interface StudyViewData {
  cards: VocabularyWord[];
  summary?: StudyQueueSummary;
  folderId?: string;
  selectedTopic?: string;
  folderName?: string;
  isReviewMode?: boolean;
  mode?: StudySessionMode;
}

export function StudyView({
  isOpen,
  onDismiss,
  data,
}: PortalProps<StudyViewData>) {
  const closeAllPortals = useCloseAllPortals();
  const [presentSettings] = usePortal(StudySettingsDialog);
  const [presentMastery] =
    usePortal<MasteryFlowerDialogData>(MasteryFlowerDialog);
  const [presentWordDetail] = usePortal<VocabularyWord>(WordDetailSheet);
  const [presentConfirmExit] = usePortal<StudyConfirmExitData>(
    StudyConfirmExitDialog,
  );
  const [showShortcuts, toggleShortcuts] = useToggle(true);
  const [overrideCards, setOverrideCards] = useState<VocabularyWord[] | null>(
    null,
  );
  const [overrideSummary, setOverrideSummary] =
    useState<StudyQueueSummary | null>(null);
  const [sessionNonce, setSessionNonce] = useState(0);

  useUnmount(() => {
    closeAllPortals();
  });

  const cards = overrideCards ?? data?.cards ?? [];
  const summary = overrideSummary ?? data?.summary;
  const selectedTopic = data?.selectedTopic;
  const isReviewMode = Boolean(data?.isReviewMode);
  const mode = data?.mode;
  const t = useTranslations('Vocabulary.Study');

  const session = useStudySession({
    cards,
    summary,
    selectedTopic,
    isReviewMode,
    mode,
    isOpen: Boolean(isOpen),
    onClose: () => handleRequestExit(),
  });

  const handleConfirmExit = () => {
    session.dismissFeedback();
    unblockAndExit();
    onDismiss?.();
  };

  const handleRequestExit = () => {
    if (session.isFinished || cards.length === 0) {
      handleConfirmExit();
      return;
    }
    presentConfirmExit({
      onConfirmExit: handleConfirmExit,
    });
  };

  const { unblockAndExit } = useBlockBrowserBack({
    isOpen: Boolean(isOpen),
    onBlock: handleRequestExit,
  });

  if (!isOpen && !data) return null;

  const handleStudyMore = async (action: StudyMoreAction) => {
    try {
      const response = await studyService.getQueue({
        mode: action.mode,
        folderId: data?.folderId,
        topic: data?.selectedTopic,
        limit: action.limit,
        ignoreDailyLimits: action.ignoreDailyLimits,
      });
      const nextCards = (response.data?.items ?? []).map(
        studyWordToVocabularyWord,
      );
      setOverrideSummary(response.data?.summary ?? null);
      setOverrideCards(nextCards);
      setSessionNonce((prev) => prev + 1);
    } catch {
      // CoreService handles error toast.
    }
  };

  const handleOpenMastery = () => {
    if (!session.currentCard) return;
    presentMastery({
      term: session.currentCard.term,
      level: session.currentCardMastery,
    });
  };

  const showLimitView = cards.length === 0 && Boolean(summary);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleRequestExit();
      }}
    >
      <DialogContent variant="fullscreen">
        <DialogTitle className="sr-only">
          {session.mode === StudySessionMode.FLASHCARD
            ? t('flashcards')
            : t('newWord')}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t('flashcards')}
        </DialogDescription>

        <div className="relative flex flex-col flex-1 overflow-hidden z-10 bg-background">
          <StudyHeader
            progressPercent={showLimitView ? 0 : session.progressPercent}
            showShortcuts={showShortcuts}
            pendingCount={session.pendingCount}
            onToggleShortcuts={toggleShortcuts}
            onSaveAndClose={handleRequestExit}
            onOpenSettings={() => presentSettings({})}
          />

          <main
            key={sessionNonce}
            className="flex-1 flex flex-col items-center justify-start pt-2 px-4 pb-12 w-full overflow-y-auto"
          >
            {!showLimitView && (
              <StudyStatusLine
                lastReview={session.lastReview}
                noticeText={session.noticeText}
                showShortcuts={showShortcuts}
                isUndoing={session.isUndoing}
                onUndo={() => void session.handleUndo()}
              />
            )}

            {showLimitView && summary ? (
              <div className="w-full max-w-xl my-auto">
                <StudyLimitView
                  summary={summary}
                  onDone={handleConfirmExit}
                  onStudyMore={handleStudyMore}
                  onOpenSettings={() => presentSettings({})}
                />
              </div>
            ) : !session.isFinished &&
              session.currentItem &&
              session.currentCard ? (
              <div className="w-full max-w-2xl flex flex-col items-center">
                {session.currentItem.exerciseType ===
                  StudyExerciseType.FLASHCARD && (
                  <div className="w-full max-w-[500px] flex flex-col items-center">
                    <div className="w-full flex items-center justify-between mb-3 px-1">
                      <span className="text-base sm:text-lg font-bold text-foreground">
                        {session.mode === StudySessionMode.FLASHCARD
                          ? t('flashcards')
                          : t('newWord')}
                      </span>

                      <MasteryFlowerBadge
                        level={session.currentCardMastery}
                        onClick={handleOpenMastery}
                      />
                    </div>

                    <StudyFlashcard
                      card={session.currentCard}
                      isFlipped={session.isFlipped}
                      showShortcuts={showShortcuts}
                      failedAudioUrl={session.failedAudioUrl}
                      onFlip={session.handleFlip}
                      onPlayUsAudio={session.handlePlayUsAudio}
                      onPlayUkAudio={session.handlePlayUkAudio}
                      onOpenWordDetail={() =>
                        presentWordDetail(session.currentCard!)
                      }
                    />

                    <StudyRatingBar
                      mode={session.mode}
                      isFlipped={session.isFlipped}
                      isGuardActive={session.isFlipGuardActive}
                      showShortcuts={showShortcuts}
                      nextIntervals={session.currentNextIntervals}
                      itemKey={session.currentItem.id}
                      onShowAnswer={session.handleFlip}
                      onRate={session.handleRateFlashcard}
                      onIntroKnown={session.handleIntroKnown}
                      onIntroLearn={session.handleIntroLearn}
                    />
                  </div>
                )}

                {session.currentItem.exerciseType ===
                  StudyExerciseType.CHOICE_TERM && (
                  <StudyChoiceTerm
                    item={session.currentItem}
                    masteryLevel={session.currentCardMastery}
                    selectedIndex={session.selectedOptionIndex}
                    onSelectOption={session.handleSelectChoiceOption}
                    onOpenMastery={handleOpenMastery}
                  />
                )}

                {session.currentItem.exerciseType ===
                  StudyExerciseType.CHOICE_MEANING && (
                  <StudyChoiceMeaning
                    item={session.currentItem}
                    masteryLevel={session.currentCardMastery}
                    selectedIndex={session.selectedOptionIndex}
                    isPlayingAudio={session.isPlaying}
                    showShortcuts={showShortcuts}
                    onPlayAudio={session.handlePlayAudio}
                    onSelectOption={session.handleSelectChoiceOption}
                    onOpenMastery={handleOpenMastery}
                  />
                )}

                {session.currentItem.exerciseType ===
                  StudyExerciseType.TYPING && (
                  <StudyTyping
                    item={session.currentItem}
                    masteryLevel={session.currentCardMastery}
                    onSubmitAnswer={session.handleSubmitTyping}
                    onOpenMastery={handleOpenMastery}
                  />
                )}
              </div>
            ) : session.isFinished ? (
              <div className="w-full max-w-xl my-auto">
                <StudyCompleted
                  missedWords={session.missedWordsList}
                  onClose={handleConfirmExit}
                />
              </div>
            ) : null}
          </main>
        </div>
      </DialogContent>
    </Dialog>
  );
}
