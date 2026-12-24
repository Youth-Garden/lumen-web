import type { Folder, FolderTopic } from '@/services/vocabulary';

import type { TodayTaskKind } from '../types';

interface TodayTaskInput {
  dueCount: number;
  learnedCount: number;
  /** Undefined when the folders could not be loaded. */
  folder?: Folder | null;
}

export const hasNewWords = (folder: Folder): boolean =>
  folder.learnedCount < folder.wordCount;

/** "done" needs a loaded folder without new words; without that proof we still offer learning. */
export const resolveTodayTask = ({
  dueCount,
  learnedCount,
  folder,
}: TodayTaskInput): TodayTaskKind => {
  if (dueCount > 0) return 'review';
  if (learnedCount === 0) return 'start';
  return folder && !hasNewWords(folder) ? 'done' : 'learn';
};

export const findNextTopic = (topics: FolderTopic[] = []) =>
  topics.find((topic) => topic.learnedCount < topic.count);
