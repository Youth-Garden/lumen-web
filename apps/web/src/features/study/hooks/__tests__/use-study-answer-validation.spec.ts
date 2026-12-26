import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudyAnswerValidation } from '../use-study-answer-validation';
import {
  StudyExerciseType,
  type StudyQueueItem,
} from '@/features/study/types/study.types';
import type { VocabularyWord } from '@/services/vocabulary';

vi.mock('@lumen/uikit/portal', () => ({
  usePortalWithoutBackdrop: () => [vi.fn(), vi.fn()],
}));

const mockCard: VocabularyWord = {
  id: 'card-1',
  term: 'Innovation',
  definitions: [],
  level: 0,
};

const mockItem: StudyQueueItem = {
  id: 'item-1',
  card: mockCard,
  exerciseType: StudyExerciseType.CHOICE_TERM,
  stepIndex: 1,
  totalSteps: 3,
  options: [
    { id: 'card-1', label: 'Innovation', isCorrect: true },
    { id: 'card-2', label: 'Stagnation', isCorrect: false },
  ],
};

describe('useStudyAnswerValidation', () => {
  const defaultProps = {
    currentCard: mockCard,
    currentItem: mockItem,
    activeQueue: [mockItem],
    masteredIds: [],
    missedWordsMap: {},
    earnedPoints: 0,
    poolCards: [mockCard],
    cards: [mockCard],
    globalCards: [mockCard],
    soundEffectsEnabled: false,
    setActiveQueue: vi.fn(),
    setMasteredIds: vi.fn(),
    setEarnedPoints: vi.fn(),
    recordMissedWord: vi.fn(),
    submitReview: vi.fn(),
    onWordGraded: vi.fn(),
    onUndoLastReview: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should verify a correct choice without submitting until the exercise is complete', () => {
    const { result } = renderHook(() => useStudyAnswerValidation(defaultProps));

    act(() => result.current.handleSelectChoiceOption(0));

    expect(result.current.feedback?.isCorrect).toBe(true);
    expect(defaultProps.submitReview).not.toHaveBeenCalled();
    expect(defaultProps.recordMissedWord).not.toHaveBeenCalled();
  });

  it('should verify an incorrect choice and record the missed word', () => {
    const { result } = renderHook(() => useStudyAnswerValidation(defaultProps));

    act(() => result.current.handleSelectChoiceOption(1));

    expect(result.current.feedback?.isCorrect).toBe(false);
    expect(defaultProps.submitReview).toHaveBeenCalledWith(
      expect.objectContaining({ wordId: 'card-1', result: 'FAILED' }),
      'Innovation',
    );
    expect(defaultProps.recordMissedWord).toHaveBeenCalledWith(mockCard);
  });

  it('should match typing input case-insensitively', () => {
    const props = {
      ...defaultProps,
      currentItem: { ...mockItem, exerciseType: StudyExerciseType.TYPING },
    };
    const { result } = renderHook(() => useStudyAnswerValidation(props));

    act(() => result.current.handleSubmitTyping('  innovation  '));

    expect(result.current.feedback?.isCorrect).toBe(true);
  });
});
