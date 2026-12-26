import {
  StudyExerciseType,
  StudyFeedbackState,
  StudyQueueItem,
  StudySessionMode,
  type MissedWordStat,
} from '@/features/study/types/study.types';
import { ExerciseType, IntroAnswer, SelfRating } from '@/services/study';
import { MemoryStage, type VocabularyWord } from '@/services/vocabulary';
import { Locale, i18nText } from '@lumen/utils';
import {
  createFlashcardItem,
  createProgressionExercise,
  getCardPrimaryDefinition,
} from './quiz-generator';

export function isNewWord(card: VocabularyWord): boolean {
  if (card.memory) {
    return card.memory.stage === MemoryStage.NEW;
  }
  return (card.level ?? 0) === 0;
}

export function resolveStudyPool(
  cards: VocabularyWord[],
  mode: StudySessionMode = StudySessionMode.LEARN_NEW,
  newWordsCount = 5,
  targetCount = 20,
  defaultTopicName = 'Chung',
): VocabularyWord[] {
  if (mode === StudySessionMode.FLASHCARD) {
    return cards.slice(0, targetCount);
  }

  if (mode === StudySessionMode.PRACTICE) {
    const dueOrLearned = cards.filter(
      (card) => !isNewWord(card) || Boolean(card.isWilted),
    );
    const pool = dueOrLearned.length > 0 ? dueOrLearned : cards;
    return pool.slice(0, targetCount);
  }

  const unlearnedCards = cards.filter(isNewWord);
  const reviewCards = cards.filter((card) => !isNewWord(card));

  let orderedUnlearned = unlearnedCards;
  if (unlearnedCards.length > 0) {
    const topicMap = new Map<string, VocabularyWord[]>();
    for (const card of unlearnedCards) {
      const top = i18nText(card.topic, Locale.EN) || defaultTopicName;
      if (!topicMap.has(top)) topicMap.set(top, []);
      topicMap.get(top)!.push(card);
    }
    orderedUnlearned = Array.from(topicMap.values()).flat();
  }

  const selectedNew = orderedUnlearned.slice(0, newWordsCount);
  const remainingSlots = Math.max(0, targetCount - selectedNew.length);
  const selectedReview = reviewCards.slice(0, remainingSlots);

  return [...selectedNew, ...selectedReview];
}

export function calculateTargetSessionPoints(
  poolCards: VocabularyWord[],
  mode: StudySessionMode = StudySessionMode.LEARN_NEW,
): number {
  if (poolCards.length === 0) return 1;
  if (mode === StudySessionMode.FLASHCARD) {
    return Math.max(1, poolCards.length);
  }
  if (mode === StudySessionMode.PRACTICE) {
    return Math.max(1, poolCards.length * 2);
  }
  const total = poolCards.reduce(
    (acc, card) => acc + (isNewWord(card) ? 3 : 2),
    0,
  );
  return Math.max(1, total);
}

export function calculateCumulativeProgressPercent(
  earnedPoints: number,
  targetPoints: number,
  isFinished: boolean,
): number {
  if (isFinished) return 100;
  if (targetPoints <= 0) return 0;
  return Math.min(
    100,
    Math.max(0, Math.round((earnedPoints / targetPoints) * 100)),
  );
}

export function createInitialStudyQueue(
  poolCards: VocabularyWord[],
  mode: StudySessionMode = StudySessionMode.LEARN_NEW,
  fallbackPool: VocabularyWord[] = [],
  globalPool: VocabularyWord[] = [],
): StudyQueueItem[] {
  if (mode === StudySessionMode.FLASHCARD) {
    return poolCards.map((card) => createFlashcardItem(card, 0, 1));
  }

  if (mode === StudySessionMode.PRACTICE) {
    return poolCards.map((card) =>
      createProgressionExercise(
        card,
        1,
        poolCards,
        fallbackPool,
        globalPool,
        false,
      ),
    );
  }

  const newCards = poolCards.filter(isNewWord);
  const reviewCards = poolCards.filter((card) => !isNewWord(card));

  const flashcardItems = newCards.map((card) =>
    createFlashcardItem(card, 0, 3),
  );
  const reviewItems = reviewCards.map((card) =>
    createProgressionExercise(
      card,
      1,
      poolCards,
      fallbackPool,
      globalPool,
      false,
    ),
  );

  return [...flashcardItems, ...reviewItems];
}

export function insertNextExerciseInQueue(
  queue: StudyQueueItem[],
  nextExercise: StudyQueueItem,
): StudyQueueItem[] {
  const remaining = queue.slice(1);
  if (remaining.length > 2) {
    const insertIdx = Math.min(remaining.length, 3);
    return [
      ...remaining.slice(0, insertIdx),
      nextExercise,
      ...remaining.slice(insertIdx),
    ];
  }
  return [...remaining, nextExercise];
}

export function sortMissedWords(
  missedMap: Record<string, MissedWordStat>,
): MissedWordStat[] {
  return Object.values(missedMap).sort(
    (firstStat, secondStat) => secondStat.errorCount - firstStat.errorCount,
  );
}

export function toApiExerciseType(
  exerciseType: StudyExerciseType,
): ExerciseType | null {
  switch (exerciseType) {
    case StudyExerciseType.CHOICE_TERM:
      return ExerciseType.CHOICE_TERM;
    case StudyExerciseType.CHOICE_MEANING:
      return ExerciseType.CHOICE_MEANING;
    case StudyExerciseType.TYPING:
      return ExerciseType.TYPING;
    default:
      return null;
  }
}

export function buildFeedbackState(
  currentCard: VocabularyWord,
  isCorrect: boolean,
  userAnswer?: string,
  exerciseType?: StudyExerciseType,
): StudyFeedbackState {
  const { meaning, partOfSpeech } = getCardPrimaryDefinition(currentCard);
  return {
    isOpen: true,
    isCorrect,
    card: currentCard,
    exerciseType,
    userAnswer,
    correctAnswer: currentCard.term,
    meaning,
    partOfSpeech,
    imageUrl: currentCard.imageUrl,
    canUndoRetype: !isCorrect && exerciseType === StudyExerciseType.TYPING,
  };
}

export function getNextQueueAfterFeedback(
  activeQueue: StudyQueueItem[],
  currentCard: VocabularyWord,
  currentItem: StudyQueueItem,
  poolCards: VocabularyWord[],
  wasCorrect: boolean,
  fallbackPool: VocabularyWord[] = [],
  globalPool: VocabularyWord[] = [],
): {
  nextQueue: StudyQueueItem[];
  isMastered: boolean;
  earnedPointsDelta: number;
} {
  const remaining = activeQueue.slice(1);
  const currentStep = currentItem.stepIndex ?? 1;
  const apiType = toApiExerciseType(currentItem.exerciseType);
  const prevExercises = currentItem.completedExercises ?? [];
  const nextCompleted = apiType
    ? Array.from(new Set([...prevExercises, apiType]))
    : prevExercises;

  if (wasCorrect) {
    if (currentStep === 1) {
      const nextStepExercise = createProgressionExercise(
        currentCard,
        2,
        poolCards,
        fallbackPool,
        globalPool,
        false,
      );
      return {
        nextQueue: insertNextExerciseInQueue(activeQueue, {
          ...nextStepExercise,
          completedExercises: nextCompleted,
        }),
        isMastered: false,
        earnedPointsDelta: 1.0,
      };
    }
    return {
      nextQueue: remaining,
      isMastered: true,
      earnedPointsDelta: 1.0,
    };
  }

  const retryExercise = createProgressionExercise(
    currentCard,
    currentStep,
    poolCards,
    fallbackPool,
    globalPool,
    true,
  );
  return {
    nextQueue: insertNextExerciseInQueue(activeQueue, {
      ...retryExercise,
      completedExercises: prevExercises,
    }),
    isMastered: false,
    earnedPointsDelta: 0.3,
  };
}

export function processIntroAction(
  answer: IntroAnswer,
  currentCard: VocabularyWord,
  poolCards: VocabularyWord[],
  activeQueue: StudyQueueItem[],
  fallbackPool: VocabularyWord[] = [],
  globalPool: VocabularyWord[] = [],
): {
  nextQueue: StudyQueueItem[];
  isMastered: boolean;
  earnedPointsDelta: number;
} {
  if (answer === IntroAnswer.KNOWN) {
    return {
      nextQueue: activeQueue.slice(1),
      isMastered: true,
      earnedPointsDelta: 3.0,
    };
  }

  const firstExercise = createProgressionExercise(
    currentCard,
    1,
    poolCards,
    fallbackPool,
    globalPool,
    false,
  );
  return {
    nextQueue: insertNextExerciseInQueue(activeQueue, {
      ...firstExercise,
      completedExercises: [],
    }),
    isMastered: false,
    earnedPointsDelta: 1.0,
  };
}

export function processSelfRatingStep(
  currentCard: VocabularyWord,
  rating: SelfRating,
  activeQueue: StudyQueueItem[],
): {
  nextQueue: StudyQueueItem[];
  isMastered: boolean;
  earnedPointsDelta: number;
} {
  if (rating === SelfRating.AGAIN) {
    const retryCard = createFlashcardItem(currentCard, 0, 1);
    return {
      nextQueue: insertNextExerciseInQueue(activeQueue, {
        ...retryCard,
        isReviewingFailed: true,
      }),
      isMastered: false,
      earnedPointsDelta: 0.3,
    };
  }

  return {
    nextQueue: activeQueue.slice(1),
    isMastered: true,
    earnedPointsDelta: 1.0,
  };
}

export function recordMissedWordItem(
  prev: Record<string, MissedWordStat>,
  card: VocabularyWord,
): Record<string, MissedWordStat> {
  const existing = prev[card.id];
  return {
    ...prev,
    [card.id]: {
      card,
      errorCount: (existing?.errorCount || 0) + 1,
    },
  };
}

export function updateMasteredWordIds(
  prev: string[],
  cardId: string,
): string[] {
  return prev.includes(cardId) ? prev : [...prev, cardId];
}

export function getCardWordId(card: VocabularyWord): string {
  return card.wordId || card.id;
}
