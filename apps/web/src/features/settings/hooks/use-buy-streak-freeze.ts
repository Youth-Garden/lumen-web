import {
  DashboardProgressResponse,
  progressKeys,
  progressService,
} from '@/services/progress';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { STREAK_FREEZE_COST } from '../constants';

export const useBuyStreakFreeze = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => progressService.buyStreakFreeze(),
    onSuccess: () => {
      queryClient.setQueryData<DashboardProgressResponse>(
        progressKeys.dashboard(),
        (current) =>
          current && {
            ...current,
            totalPoints: current.totalPoints - STREAK_FREEZE_COST,
            streakFreezes: current.streakFreezes + 1,
          },
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: progressKeys.dashboard(),
      });
    },
  });
};
