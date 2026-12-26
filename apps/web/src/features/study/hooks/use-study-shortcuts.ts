'use client';

import { type RefObject } from 'react';
import {
  StudyExerciseType,
  StudySessionMode,
} from '@/features/study/types/study.types';
import { SelfRating } from '@/services/study';
import { useKeyPress } from '@lumen/hooks';
import { usePortalStore } from '@lumen/uikit/portal';
import {
  ChoiceShortcutKey,
  FlashcardRatingShortcutKey,
  FlashcardShortcutKey,
  StudyGlobalShortcutKey,
} from '../constants';

export interface UseStudyShortcutsProps {
  isOpen: boolean;
  isFinished: boolean;
  isFlipped: boolean;
  isFlipGuardActive?: boolean;
  isFeedbackOpen: boolean;
  exerciseType: StudyExerciseType;
  mode?: StudySessionMode;
  canFlipRef: RefObject<boolean | null>;
  onFlip: () => void;
  onRateFlashcard?: (rating: SelfRating) => void;
  onIntroKnown?: () => void;
  onIntroLearn?: () => void;
  onUndo?: () => void;
  onSelectChoice?: (index: number) => void;
  onContinueFeedback?: () => void;
  onPlayUsAudio?: () => void;
  onPlayUkAudio?: () => void;
  onReplayAudio?: () => void;
  onClose: () => void;
}

const isButtonFocused = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.tagName === 'BUTTON';

export function useStudyShortcuts({
  isOpen,
  isFinished,
  isFlipped,
  isFlipGuardActive = false,
  isFeedbackOpen,
  exerciseType,
  mode,
  canFlipRef,
  onFlip,
  onRateFlashcard,
  onIntroKnown,
  onIntroLearn,
  onUndo,
  onSelectChoice,
  onContinueFeedback,
  onPlayUsAudio,
  onPlayUkAudio,
  onReplayAudio,
  onClose,
}: UseStudyShortcutsProps) {
  useKeyPress(
    () => true,
    (event: KeyboardEvent) => {
      if (event.repeat) return;

      const isAudioPermitted =
        isFeedbackOpen ||
        exerciseType === StudyExerciseType.FLASHCARD ||
        exerciseType === StudyExerciseType.CHOICE_MEANING;

      if (
        isAudioPermitted &&
        event.key === StudyGlobalShortcutKey.REPLAY_AUDIO
      ) {
        event.preventDefault();
        onReplayAudio?.();
        return;
      }

      if (isFeedbackOpen) {
        if (
          (event.code === FlashcardShortcutKey.SPACE ||
            event.key === FlashcardShortcutKey.ENTER) &&
          !isButtonFocused(event.target)
        ) {
          event.preventDefault();
          onContinueFeedback?.();
          return;
        }
        if (event.key.toLowerCase() === StudyGlobalShortcutKey.AUDIO_US) {
          event.preventDefault();
          onPlayUsAudio?.();
          return;
        }
        if (event.key.toLowerCase() === StudyGlobalShortcutKey.AUDIO_UK) {
          event.preventDefault();
          onPlayUkAudio?.();
          return;
        }
        return;
      }

      const openPortals = usePortalStore
        .getState()
        .portals.filter((portal) => portal.isOpen);
      if (openPortals.length > 1) return;

      if (event.key === StudyGlobalShortcutKey.CLOSE) {
        event.preventDefault();
        onClose();
        return;
      }

      if (
        event.key.toLowerCase() === StudyGlobalShortcutKey.UNDO &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        onUndo?.();
        return;
      }

      if (isFinished) return;

      if (
        isAudioPermitted &&
        event.key.toLowerCase() === StudyGlobalShortcutKey.AUDIO_US
      ) {
        event.preventDefault();
        onPlayUsAudio?.();
        return;
      }
      if (
        isAudioPermitted &&
        event.key.toLowerCase() === StudyGlobalShortcutKey.AUDIO_UK
      ) {
        event.preventDefault();
        onPlayUkAudio?.();
        return;
      }

      if (exerciseType === StudyExerciseType.FLASHCARD) {
        if (!isFlipped) {
          if (
            (event.code === FlashcardShortcutKey.SPACE ||
              event.key === FlashcardShortcutKey.ENTER) &&
            !isButtonFocused(event.target)
          ) {
            if (!canFlipRef.current) return;
            event.preventDefault();
            onFlip();
          }
          return;
        }

        if (
          event.code === FlashcardShortcutKey.SPACE &&
          !isButtonFocused(event.target)
        ) {
          event.preventDefault();
          onFlip();
          return;
        }

        if (isFlipGuardActive) return;

        if (mode === StudySessionMode.FLASHCARD) {
          if (event.key === FlashcardRatingShortcutKey.AGAIN) {
            event.preventDefault();
            onRateFlashcard?.(SelfRating.AGAIN);
          } else if (event.key === FlashcardRatingShortcutKey.HARD) {
            event.preventDefault();
            onRateFlashcard?.(SelfRating.HARD);
          } else if (event.key === FlashcardRatingShortcutKey.GOOD) {
            event.preventDefault();
            onRateFlashcard?.(SelfRating.GOOD);
          } else if (event.key === FlashcardRatingShortcutKey.EASY) {
            event.preventDefault();
            onRateFlashcard?.(SelfRating.EASY);
          }
        } else {
          if (event.key === FlashcardShortcutKey.KNOWN) {
            event.preventDefault();
            onIntroKnown?.();
          } else if (
            event.key === FlashcardShortcutKey.LEARN ||
            (event.key === FlashcardShortcutKey.ENTER &&
              !isButtonFocused(event.target))
          ) {
            event.preventDefault();
            onIntroLearn?.();
          }
        }
      } else if (
        exerciseType === StudyExerciseType.CHOICE_TERM ||
        exerciseType === StudyExerciseType.CHOICE_MEANING
      ) {
        if (event.key === ChoiceShortcutKey.CHOICE_1) {
          event.preventDefault();
          onSelectChoice?.(0);
        } else if (event.key === ChoiceShortcutKey.CHOICE_2) {
          event.preventDefault();
          onSelectChoice?.(1);
        } else if (event.key === ChoiceShortcutKey.CHOICE_3) {
          event.preventDefault();
          onSelectChoice?.(2);
        } else if (event.key === ChoiceShortcutKey.CHOICE_4) {
          event.preventDefault();
          onSelectChoice?.(3);
        }
      }
    },
    {
      disabled: !isOpen,
      ignoreInputElements: true,
    },
  );
}
