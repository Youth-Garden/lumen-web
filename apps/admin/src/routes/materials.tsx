import { createRoute } from '@tanstack/react-router';

import { MaterialEditorPage } from '@/features/material/pages/material-editor-page';
import {
  MaterialListPage,
  type MaterialSearchState,
} from '@/features/material/pages/material-list-page';
import { Permission, RouteEnum } from '@/shared/enums';
import { parseTableSearch } from '@/shared/utils/table-search';

import { staffRoute } from './staff';

const MATERIAL_SORT_FIELDS = ['title', 'level', 'updatedAt'] as const;

export const materialsRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.MATERIALS,
  staticData: { permission: Permission.MATERIAL_READ },
  validateSearch: (raw: Record<string, unknown>): MaterialSearchState => {
    const base = parseTableSearch(raw, MATERIAL_SORT_FIELDS);
    return {
      ...base,
      level: typeof raw.level === 'string' ? raw.level : undefined,
      status: typeof raw.status === 'string' ? raw.status : undefined,
    };
  },
  component: MaterialListPage,
});

export const materialDetailRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.MATERIAL_DETAIL,
  staticData: { permission: Permission.MATERIAL_READ },
  component: function MaterialDetailRouteComponent() {
    const { materialId } = materialDetailRoute.useParams();
    return <MaterialEditorPage materialId={materialId} />;
  },
});
