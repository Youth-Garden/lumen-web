import {
  StudyView,
  type StudyViewData,
} from '@/features/study/components/study-view';
import { StudySessionMode } from '@/features/study/types/study.types';
import {
  useActiveFolder,
  useFolderTopics,
  useStartStudy,
} from '@/features/vocabulary/hooks';
import { useLocale } from '@/shared/hooks';
import { i18nText } from '@lumen/utils';
import { usePortalWithoutBackdrop } from '@lumen/uikit/portal';

import { findNextTopic } from '../utils';

/** Where the next new words come from, and how to start learning them. */
export function useLearnNew() {
  const locale = useLocale();
  const [presentStudyView] = usePortalWithoutBackdrop<StudyViewData>(StudyView);
  const startStudy = useStartStudy(presentStudyView);

  const { activeFolder: folder, ...folders } = useActiveFolder();
  const topics = useFolderTopics(folder?.id ?? '');
  const topic = findNextTopic(topics.data);

  // The topic only adds detail: without it the whole folder is offered.
  const place = [folder?.name, topic?.name]
    .map((name) => i18nText(name, locale))
    .filter(Boolean)
    .join(' · ');

  const learn = (limit?: number) => {
    if (!folder) return;
    void startStudy({
      folderId: folder.id,
      topic: topic?.id,
      mode: StudySessionMode.LEARN_NEW,
      title: i18nText(folder.name, locale),
      wordCount: folder.wordCount,
      limit,
    });
  };

  return {
    folder,
    topic,
    place,
    learn,
    isLoaded: Boolean(folders.data) && !topics.isLoading,
    isError: folders.isLoadingError,
    isFetching: folders.isFetching,
    refetch: () => void folders.refetch(),
  };
}
