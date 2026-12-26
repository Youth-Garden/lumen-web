'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { PathStep } from './path-step';
import { StepRow } from './step-row';

/** A new learner sees how Lumen works instead of charts without data. */
export function StarterPath({ task }: { task: ReactNode }) {
  const t = useTranslations('Dashboard.Today');

  return (
    <ol className="max-w-181">
      <PathStep number={1} isCurrent>
        {task}
      </PathStep>
      <PathStep number={2}>
        <StepRow title={t('howReviewTitle')} note={t('howReviewNote')} />
      </PathStep>
      <PathStep number={3}>
        <StepRow title={t('howGoalTitle')} note={t('howGoalNote')} />
      </PathStep>
    </ol>
  );
}
