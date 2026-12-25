import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TopicDetailPage } from '../topic-detail-page';

const {
  useParamsMock,
  pushMock,
  useFolderTopicsMock,
  useFolderWordsInfiniteMock,
} = vi.hoisted(() => ({
  useParamsMock: vi.fn(),
  pushMock: vi.fn(),
  useFolderTopicsMock: vi.fn(),
  useFolderWordsInfiniteMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useParams: () => useParamsMock(),
  useRouter: () => ({ push: pushMock }),
}));

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock('@/shared/hooks', () => ({
  useLocale: () => 'en',
  useSetBreadcrumb: vi.fn(),
}));

vi.mock('@lumen/uikit/portal', () => ({
  usePortalWithoutBackdrop: () => [vi.fn()],
}));

vi.mock('@/shared/components/not-found-view', () => ({
  NotFoundView: () => <div>NOT_FOUND_VIEW</div>,
}));

vi.mock('@/shared/components/error-view', () => ({
  ErrorView: () => <div>ERROR_VIEW</div>,
}));

vi.mock('../../components/folder-detail/topic-words-list', () => ({
  TopicWordsList: ({ words }: { words: Array<{ term: string }> }) => (
    <div>WORDS:{words.map((word) => word.term).join(',')}</div>
  ),
}));

vi.mock('@/features/study/components/study-bottom-action-bar', () => ({
  StudyBottomActionBar: () => null,
}));

vi.mock('@/features/vocabulary/hooks', () => ({
  useVocabularyFolderDetail: () => ({
    data: { id: 'folder-1', name: { en: 'NGSL' }, isSystem: true },
    isLoading: false,
    isLoadingError: false,
  }),
  useFolderTopics: (...args: unknown[]) => useFolderTopicsMock(...args),
  useFolderWordsInfinite: (...args: unknown[]) =>
    useFolderWordsInfiniteMock(...args),
  useStartStudy: () => vi.fn(),
}));

describe('TopicDetailPage (BUG-32)', () => {
  beforeEach(() => {
    pushMock.mockReset();
    useFolderTopicsMock.mockReset();
    useFolderWordsInfiniteMock.mockReset();
  });

  it('should render NotFoundView instead of throwing on malformed escape %E0%A4%A', () => {
    useParamsMock.mockReturnValue({ id: 'folder-1', topic: '%E0%A4%A' });
    useFolderTopicsMock.mockReturnValue({
      data: [],
      isLoading: false,
      isLoadingError: false,
    });
    useFolderWordsInfiniteMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      isLoadingError: false,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    });

    render(<TopicDetailPage />);

    expect(screen.getByText('NOT_FOUND_VIEW')).toBeInTheDocument();
    expect(useFolderWordsInfiniteMock).toHaveBeenCalledWith(
      'folder-1',
      '%E0%A4%A',
      { enabled: false },
    );
  });

  it('should open a topic whose name contains a decoded % character', () => {
    useParamsMock.mockReturnValue({ id: 'folder-1', topic: '50% off' });
    useFolderTopicsMock.mockReturnValue({
      data: [
        {
          id: 'topic-pct',
          name: { en: '50% off' },
          topic: { en: '50% off' },
          count: 1,
          learnedCount: 0,
          dueCount: 0,
        },
      ],
      isLoading: false,
      isLoadingError: false,
    });
    useFolderWordsInfiniteMock.mockReturnValue({
      data: { pages: [{ items: [{ id: 'w-1', term: 'discount' }] }] },
      isLoading: false,
      isLoadingError: false,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    });

    render(<TopicDetailPage />);

    expect(screen.getByText('WORDS:discount')).toBeInTheDocument();
    expect(useFolderWordsInfiniteMock).toHaveBeenCalledWith(
      'folder-1',
      'topic-pct',
      { enabled: true },
    );
  });
});
