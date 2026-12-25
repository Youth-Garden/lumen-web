'use client';

import { ErrorView } from '@/shared/components/error-view';
import { NotFoundView } from '@/shared/components/not-found-view';
import { useLocale } from '@/shared/hooks';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';

import { StudyBottomActionBar } from '@/features/study/components/study-bottom-action-bar';
import {
  StudyView,
  type StudyViewData,
} from '@/features/study/components/study-view';
import { StudySessionMode } from '@/features/study/types/study.types';
import {
  useFolderTopics,
  useFolderWordsInfinite,
  useStartStudy,
  useVocabularyFolderDetail,
} from '@/features/vocabulary/hooks';
import { RouteEnum } from '@/shared/constants';
import { useSetBreadcrumb, type BreadcrumbConfigItem } from '@/shared/hooks';
import { i18nText } from '@lumen/utils';
import { formatUrl, isMissingPageError } from '@lumen/shared-api';
import { Skeleton } from '@lumen/uikit/components';
import { usePortalWithoutBackdrop } from '@lumen/uikit/portal';
import { TopicWordsList } from '../components/folder-detail/topic-words-list';
import { decodeTopicParam } from '../utils/topic-url.utils';

export function TopicDetailPage() {
  const t = useTranslations('Vocabulary.Folders');
  const locale = useLocale();
  const router = useRouter();
  const params = useParams();

  const folderId = typeof params?.id === 'string' ? params.id : '';
  const rawTopic = typeof params?.topic === 'string' ? params.topic : '';
  const { topicName, isMalformed } = useMemo(
    () => decodeTopicParam(rawTopic),
    [rawTopic],
  );

  const folderQuery = useVocabularyFolderDetail(folderId);
  const topicsQuery = useFolderTopics(folderId);
  const { data: folderDetail, isLoading: isLoadingFolder } = folderQuery;
  const { data: topics = [], isLoading: isLoadingTopics } = topicsQuery;

  const topicInfo = useMemo(
    () =>
      topics.find(
        (item) =>
          item.id === topicName ||
          Object.values(item.name || item.topic).includes(topicName),
      ),
    [topics, topicName],
  );

  const resolvedTopic = topicInfo?.id || topicName;
  const wordsQuery = useFolderWordsInfinite(folderId, resolvedTopic, {
    enabled:
      Boolean(folderId) &&
      Boolean(resolvedTopic) &&
      (!isMalformed || Boolean(topicInfo)),
  });
  const {
    data: wordsInfiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingWords,
  } = wordsQuery;

  const [presentStudyView] = usePortalWithoutBackdrop<StudyViewData>(StudyView);
  const startStudy = useStartStudy(presentStudyView);

  const localizedTopicTitle = topicInfo
    ? i18nText(topicInfo.name || topicInfo.topic, locale)
    : topicName;
  const words = useMemo(
    () =>
      (
        wordsInfiniteData?.pages.flatMap((page) => page?.items ?? []) ?? []
      ).filter((word) => Boolean(word && word.id)),
    [wordsInfiniteData?.pages],
  );

  const folderDisplayName = i18nText(folderDetail?.name, locale);

  useSetBreadcrumb(
    useMemo(() => {
      const items: BreadcrumbConfigItem[] = [
        { label: t('title'), href: RouteEnum.VOCABULARY },
      ];
      if (isLoadingFolder && !folderDetail) {
        items.push({ label: '', isLoading: true });
      } else if (folderDetail) {
        items.push({
          label: folderDisplayName,
          href: formatUrl(RouteEnum.FOLDER_DETAIL, { id: folderId }),
        });
      }
      items.push({
        label: localizedTopicTitle || topicName,
        isLoading:
          (isLoadingTopics || isLoadingWords) &&
          !localizedTopicTitle &&
          !topicName,
      });
      return items;
    }, [
      t,
      folderId,
      folderDetail,
      folderDisplayName,
      isLoadingFolder,
      localizedTopicTitle,
      topicName,
      isLoadingTopics,
      isLoadingWords,
    ]),
  );

  const handleStudy = (mode: StudySessionMode) =>
    startStudy({
      folderId,
      topic: resolvedTopic,
      mode,
      title: localizedTopicTitle || topicName,
      wordCount: words.length,
    });

  const isLoading = isLoadingFolder || isLoadingTopics || isLoadingWords;

  if (isLoading) {
    return (
      <div className="w-full py-2 pb-36">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 15 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center text-center p-3 sm:p-4 rounded-2xl gap-2.5"
            >
              <Skeleton className="w-[50px] h-[50px] rounded-full shrink-0" />
              <div className="w-full flex flex-col items-center gap-1.5 px-1">
                <Skeleton className="h-4 w-20 sm:w-24 rounded-md" />
                <Skeleton className="h-3.5 w-24 sm:w-28 rounded-md" />
              </div>
            </div>
          ))}
        </div>

        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-card/90 backdrop-blur-md rounded-full shadow-lg p-1.5 px-3 border border-border/40">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </div>
    );
  }

  const failedQueries = [folderQuery, topicsQuery, wordsQuery].filter(
    (query) => query.isLoadingError,
  );

  if (failedQueries.some((query) => isMissingPageError(query.error))) {
    return <NotFoundView />;
  }

  if (failedQueries.length > 0) {
    return (
      <ErrorView
        onReset={() => failedQueries.forEach((query) => query.refetch())}
      />
    );
  }

  if (!topicInfo && !words.length) {
    return (
      <NotFoundView
        backLabel={t('backToFolder')}
        onBack={() =>
          router.push(formatUrl(RouteEnum.FOLDER_DETAIL, { id: folderId }))
        }
      />
    );
  }

  return (
    <div className="w-full py-2 pb-36">
      <TopicWordsList
        words={words}
        canRemoveWords={folderDetail?.isSystem === false}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onFetchNextPage={fetchNextPage}
      />

      {words.length > 0 && (
        <StudyBottomActionBar
          onLearnNew={() => handleStudy(StudySessionMode.LEARN_NEW)}
          onPractice={() => handleStudy(StudySessionMode.PRACTICE)}
          onFlashcard={() => handleStudy(StudySessionMode.FLASHCARD)}
        />
      )}
    </div>
  );
}
