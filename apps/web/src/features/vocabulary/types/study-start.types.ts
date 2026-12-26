import type { StudySessionMode } from '@/features/study/types/study.types';

export interface StartStudyOptions {
  folderId: string;
  /** Topic id or name; the API accepts both. */
  topic?: string;
  mode: StudySessionMode;
  title: string;
  wordCount: number;
  /** Most words to load; the whole session is made from them. */
  limit?: number;
}
