'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import type { StudyViewData } from '@/features/study/components/study-view';
import { StudySessionMode } from '@/features/study/types/study.types';
import { dueWordToVocabularyWord, studyService } from '@/services/study';
import { vocabularyService, type VocabularyWord } from '@/services/vocabulary';

import type { StartStudyOptions } from '../types';
import { getEmptyStudyMessageKey } from '../utils';

const STUDY_WORDS_LIMIT = 200;

const loadStudyWords = async ({
  folderId,
  topic,
  mode,
  limit = STUDY_WORDS_LIMIT,
}: StartStudyOptions): Promise<VocabularyWord[]> => {
  if (mode === StudySessionMode.FLASHCARD) {
    const res = await vocabularyService.getFolderWords(
      folderId,
      topic,
      1,
      limit,
    );
    return res?.data?.items ?? [];
  }

  const res = await studyService.listDueWords({
    folderId,
    topic,
    includeNew: mode === StudySessionMode.LEARN_NEW,
    limit,
  });
  return (res?.data ?? []).map(dueWordToVocabularyWord);
};

export const useStartStudy = (
  presentStudyView: (data: StudyViewData) => void,
) => {
  const t = useTranslations('Vocabulary.Folders');

  return async (options: StartStudyOptions) => {
    try {
      const cards = await loadStudyWords(options);

      if (!cards.length) {
        toast.info(t(getEmptyStudyMessageKey(options)));
        return;
      }

      presentStudyView({
        cards,
        selectedTopic: options.topic,
        mode: options.mode,
        folderName: options.title,
      });
    } catch {
      // CoreService already shows the error toast.
    }
  };
};
