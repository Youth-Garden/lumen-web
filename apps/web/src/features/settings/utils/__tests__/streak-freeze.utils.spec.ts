import { describe, expect, it } from 'vitest';
import { StreakFreezeBlockReason } from '../../types/streak-freeze.types';
import { getStreakFreezeBlockReason } from '../streak-freeze.utils';

describe('getStreakFreezeBlockReason', () => {
  it.each([
    [500, 0, null],
    [500, 4, null],
    [499, 0, StreakFreezeBlockReason.NOT_ENOUGH_XP],
    [5000, 5, StreakFreezeBlockReason.LIMIT_REACHED],
    [0, 5, StreakFreezeBlockReason.LIMIT_REACHED],
  ])(
    'should handle %i XP and %i freezes',
    (totalPoints, streakFreezes, expected) => {
      expect(getStreakFreezeBlockReason({ totalPoints, streakFreezes })).toBe(
        expected,
      );
    },
  );
});
