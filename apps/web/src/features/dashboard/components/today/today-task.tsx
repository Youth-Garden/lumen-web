'use client';

import { Button } from '@lumen/uikit/components';
import { useTranslations } from 'next-intl';

import type { Folder } from '@/services/vocabulary';
import { RouteEnum } from '@/shared/constants';
import { useLocale } from '@/shared/hooks';
import { useRouter } from '@/shared/i18n/routing';
import { i18nText } from '@lumen/utils';

import { FIRST_SESSION_WORDS } from '../../constants';
import type { TodayTaskKind } from '../../types';
import { TaskCard } from './task-card';

const WORD_CARDS = '/images/dashboard/word-cards.svg';
const ALL_DONE = '/images/dashboard/all-done.svg';

interface TodayTaskProps {
  kind: TodayTaskKind;
  dueCount: number;
  folder: Folder | null;
  /** Folder and topic the new words come from. */
  place?: string;
  onLearn: (limit?: number) => void;
}

export function TodayTask({
  kind,
  dueCount,
  folder,
  place,
  onLearn,
}: TodayTaskProps) {
  const t = useTranslations('Dashboard.Today.task');
  const locale = useLocale();
  const router = useRouter();

  const renderAction = (label: string, onClick: () => void) => (
    <Button size="lg" className="w-full md:w-auto" onClick={onClick}>
      {label}
    </Button>
  );
  const chooseFolder = () => router.push(RouteEnum.FOLDER_SELECTION);

  if (kind === 'review') {
    return (
      <TaskCard
        title={t('reviewTitle')}
        amount={{
          value: new Intl.NumberFormat(locale).format(dueCount),
          unit: t('reviewUnit', { count: dueCount }),
        }}
        note={t('reviewNote')}
        action={renderAction(t('reviewAction'), () =>
          router.push(RouteEnum.VOCABULARY_DUE),
        )}
        illustration={WORD_CARDS}
      />
    );
  }

  if (kind === 'done') {
    return (
      <TaskCard
        title={t('doneTitle')}
        note={t('doneNote', { folder: i18nText(folder?.name, locale) })}
        action={renderAction(t('chooseFolder'), chooseFolder)}
        illustration={ALL_DONE}
      />
    );
  }

  const isFirst = kind === 'start';
  const title = isFirst
    ? t('startTitle', { count: FIRST_SESSION_WORDS })
    : t('learnTitle');

  if (!folder) {
    return (
      <TaskCard
        title={title}
        note={t('chooseFolderNote')}
        action={renderAction(t('chooseFolder'), chooseFolder)}
        illustration={WORD_CARDS}
      />
    );
  }

  return (
    <TaskCard
      title={title}
      note={
        isFirst
          ? t('startNote', { folder: i18nText(folder.name, locale) })
          : t('learnNote', { place: place ?? '' })
      }
      action={renderAction(t(isFirst ? 'startAction' : 'learnAction'), () =>
        onLearn(isFirst ? FIRST_SESSION_WORDS : undefined),
      )}
      illustration={WORD_CARDS}
    />
  );
}
