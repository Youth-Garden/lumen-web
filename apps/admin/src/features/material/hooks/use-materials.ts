import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  materialKeys,
  materialService,
  type AdminMaterialListParams,
  type AdminMaterialUpdatePayload,
} from '@/services/material';

export function useAdminMaterials(params: AdminMaterialListParams) {
  return useQuery({
    queryKey: materialKeys.list(params),
    queryFn: () => materialService.getMaterials(params).then((res) => res.data),
    placeholderData: (previous) => previous,
  });
}

export function useAdminMaterialDetail(id: string) {
  return useQuery({
    queryKey: materialKeys.detail(id),
    queryFn: () =>
      materialService.getMaterialDetail(id).then((res) => res.data),
    enabled: Boolean(id),
  });
}

export function useUpdateAdminMaterial(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdminMaterialUpdatePayload) =>
      materialService.updateMaterial(id, payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materialKeys.lists() });
      queryClient.invalidateQueries({ queryKey: materialKeys.detail(id) });
    },
  });
}
