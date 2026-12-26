'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import type { StudyViewData } from '@/features/study/components/study-view';
import { StudySessionMode } from '@/features/study/types/study.types';
import {
  StudyQueueMode,
  studyService,
  studyWordToVocabularyWord,
  type StudyQueueSummary,
} from '@/services/study';
import type { VocabularyWord } from '@/services/vocabulary';

import type { StartStudyOptions } from '../types';
import { getEmptyStudyMessageKey } from '../utils';

const STUDY_WORDS_LIMIT = 200;

const toQueueMode = (mode: StudySessionMode): StudyQueueMode => {
  switch (mode) {
    case StudySessionMode.LEARN_NEW:
      return StudyQueueMode.LEARN;
    case StudySessionMode.PRACTICE:
      return StudyQueueMode.REVIEW;
    case StudySessionMode.FLASHCARD:
    default:
      return StudyQueueMode.LEARN;
  }
};

const loadStudyQueue = async ({
  folderId,
  topic,
  mode,
  limit = STUDY_WORDS_LIMIT,
}: StartStudyOptions): Promise<{
  cards: VocabularyWord[];
  summary?: StudyQueueSummary;
}> => {
  const res = await studyService.getQueue({
    mode: toQueueMode(mode),
    folderId,
    topic,
    limit,
  });
  return {
    cards: (res?.data?.items ?? []).map(studyWordToVocabularyWord),
    summary: res?.data?.summary,
  };
};

export const useStartStudy = (
  presentStudyView: (data: StudyViewData) => void,
) => {
  const t = useTranslations('Vocabulary.Folders');

  return async (options: StartStudyOptions) => {
    try {
      const { cards, summary } = await loadStudyQueue(options);

      if (!cards.length) {
        if (
          summary &&
          (summary.newPausedReason ||
            summary.isReviewLimitReached ||
            summary.newPerDay === 0)
        ) {
          presentStudyView({
            cards: [],
            summary,
            folderId: options.folderId,
            selectedTopic: options.topic,
            mode: options.mode,
            folderName: options.title,
          });
          return;
        }
        toast.info(t(getEmptyStudyMessageKey(options)));
        return;
      }

      presentStudyView({
        cards,
        summary,
        folderId: options.folderId,
        selectedTopic: options.topic,
        mode: options.mode,
        folderName: options.title,
      });
    } catch {
      // CoreService already shows the error toast.
    }
  };
};
