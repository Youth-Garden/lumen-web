import { StudySessionMode } from '@/features/study/types/study.types';

import type { StartStudyOptions } from '../types';

export const getEmptyStudyMessageKey = ({
  mode,
  topic,
  wordCount,
}: StartStudyOptions) => {
  if (wordCount === 0 || mode === StudySessionMode.FLASHCARD) {
    return 'noWordsToStudy';
  }
  if (mode === StudySessionMode.PRACTICE) return 'noWordsToReview';
  return topic ? 'allWordsLearnedInTopic' : 'allWordsLearnedInFolder';
};
