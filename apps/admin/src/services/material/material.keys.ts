import type { AdminMaterialListParams } from './material.types';

export const materialKeys = {
  all: ['admin', 'materials'] as const,
  lists: () => [...materialKeys.all, 'list'] as const,
  list: (params: AdminMaterialListParams) =>
    [...materialKeys.lists(), params] as const,
  details: () => [...materialKeys.all, 'detail'] as const,
  detail: (id: string) => [...materialKeys.details(), id] as const,
};
