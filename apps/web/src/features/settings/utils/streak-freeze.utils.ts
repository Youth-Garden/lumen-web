import type { DashboardProgressResponse } from '@/services/progress';
import { MAX_STREAK_FREEZES, STREAK_FREEZE_COST } from '../constants';
import { StreakFreezeBlockReason } from '../types/streak-freeze.types';

type StreakFreezeBalance = Pick<
  DashboardProgressResponse,
  'streakFreezes' | 'totalPoints'
>;

export function getStreakFreezeBlockReason({
  streakFreezes,
  totalPoints,
}: StreakFreezeBalance): StreakFreezeBlockReason | null {
  if (streakFreezes >= MAX_STREAK_FREEZES) {
    return StreakFreezeBlockReason.LIMIT_REACHED;
  }
  if (totalPoints < STREAK_FREEZE_COST) {
    return StreakFreezeBlockReason.NOT_ENOUGH_XP;
  }
  return null;
}
