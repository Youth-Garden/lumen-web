import { createRoute } from '@tanstack/react-router';

import {
  MediaLibraryPage,
  type MediaSearchState,
} from '@/features/media/pages/media-library-page';
import { MediaKind } from '@/services/media';
import { Permission, RouteEnum } from '@/shared/enums';
import { parseTableSearch } from '@/shared/utils/table-search';

import { staffRoute } from './staff';

const MEDIA_SORT_FIELDS = ['createdAt', 'bytes'] as const;

export const mediaRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.MEDIA,
  staticData: { permission: Permission.MEDIA_READ },
  validateSearch: (raw: Record<string, unknown>): MediaSearchState => {
    const base = parseTableSearch(raw, MEDIA_SORT_FIELDS);
    const kind =
      raw.kind === MediaKind.AUDIO ? MediaKind.AUDIO : MediaKind.IMAGE;
    const used =
      raw.used === 'true' || raw.used === 'false' ? raw.used : undefined;

    return {
      ...base,
      kind,
      used,
    };
  },
  component: MediaLibraryPage,
});
