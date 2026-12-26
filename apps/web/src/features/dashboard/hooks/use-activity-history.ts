import { useMemo } from 'react';

import { RECENT_PERIOD } from '../constants';
import type { ActivityPeriod } from '../types';
import { getRecentStart, toMinutesByDate } from '../utils';
import { useHeatmap } from './use-heatmap';

export interface ActivityHistory {
  /** Undefined until every year of the period is loaded. */
  minutesByDate?: ReadonlyMap<string, number>;
  isError: boolean;
  isFetching: boolean;
  refetch: () => void;
}

/** The recent period reaches into last year during the first months of a year. */
export function useActivityHistory(
  period: ActivityPeriod,
  today: Date,
): ActivityHistory {
  const year = period === RECENT_PERIOD ? today.getFullYear() : period;
  const needsLastYear =
    period === RECENT_PERIOD && getRecentStart(today).getFullYear() < year;

  const main = useHeatmap(year);
  const lastYear = useHeatmap(year - 1, { enabled: needsLastYear });

  const minutesByDate = useMemo(() => {
    if (!main.data || (needsLastYear && !lastYear.data)) return undefined;
    return toMinutesByDate([
      ...main.data,
      ...(needsLastYear ? (lastYear.data ?? []) : []),
    ]);
  }, [main.data, lastYear.data, needsLastYear]);

  return {
    minutesByDate,
    isError: !minutesByDate && (main.isError || lastYear.isError),
    isFetching: main.isFetching || lastYear.isFetching,
    refetch: () => {
      if (!main.data) void main.refetch();
      if (needsLastYear && !lastYear.data) void lastYear.refetch();
    },
  };
}
