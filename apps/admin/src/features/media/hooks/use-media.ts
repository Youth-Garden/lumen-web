import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  mediaKeys,
  mediaService,
  type MediaListParams,
} from '@/services/media';

export function useMediaList(params: MediaListParams, enabled = true) {
  return useQuery({
    queryKey: mediaKeys.list(params),
    queryFn: () => mediaService.getMediaList(params).then((res) => res.data),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useMediaDetail(id: string | null) {
  return useQuery({
    queryKey: mediaKeys.detail(id ?? ''),
    queryFn: () => mediaService.getMediaDetail(id!).then((res) => res.data),
    enabled: Boolean(id),
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => mediaService.deleteMedia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mediaKeys.lists() });
    },
  });
}
