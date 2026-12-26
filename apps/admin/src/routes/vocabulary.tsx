import { createRoute } from '@tanstack/react-router';

import {
  VocabularyListPage,
  type VocabularySearchState,
} from '@/features/vocabulary/pages/vocabulary-list-page';
import { WordEditorPage } from '@/features/vocabulary/pages/word-editor-page';
import { Permission, RouteEnum } from '@/shared/enums';
import { parseTableSearch } from '@/shared/utils/table-search';

import { staffRoute } from './staff';

const VOCABULARY_SORT_FIELDS = [
  'term',
  'cefrLevel',
  'frequencyRank',
  'updatedAt',
] as const;

export const vocabularyRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.VOCABULARY,
  staticData: { permission: Permission.VOCABULARY_READ },
  validateSearch: (raw: Record<string, unknown>): VocabularySearchState => {
    const base = parseTableSearch(raw, VOCABULARY_SORT_FIELDS);
    return {
      ...base,
      level: typeof raw.level === 'string' ? raw.level : undefined,
      status: typeof raw.status === 'string' ? raw.status : undefined,
      missing: typeof raw.missing === 'string' ? raw.missing : undefined,
      folderId: typeof raw.folderId === 'string' ? raw.folderId : undefined,
      topicId: typeof raw.topicId === 'string' ? raw.topicId : undefined,
    };
  },
  component: VocabularyListPage,
});

export const vocabularyNewRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.VOCABULARY_NEW,
  staticData: { permission: Permission.VOCABULARY_CREATE },
  component: () => <WordEditorPage />,
});

export const vocabularyDetailRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.VOCABULARY_DETAIL,
  staticData: { permission: Permission.VOCABULARY_READ },
  component: function VocabularyDetailRouteComponent() {
    const { wordId } = vocabularyDetailRoute.useParams();
    return <WordEditorPage wordId={wordId} />;
  },
});
