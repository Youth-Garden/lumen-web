'use client';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

import type { Folder, FolderTopic } from '@/services/vocabulary';
import { RouteEnum } from '@/shared/constants';
import { useRouter } from '@/shared/i18n/routing';

import { hasNewWords } from '../../utils';
import { StepRow } from './step-row';

interface NextStepProps {
  folder: Folder | null;
  topic?: FolderTopic;
  place: string;
  onLearn: () => void;
}

export function NextStep({ folder, topic, place, onLearn }: NextStepProps) {
  const t = useTranslations('Dashboard.Today');
  const router = useRouter();

  if (!folder || !hasNewWords(folder)) {
    return (
      <StepRow
        title={t('nextFolderTitle')}
        note={folder ? t('nextFolderNote', { folder: place }) : t('noFolder')}
        action={
          <Button
            variant="secondary"
            onClick={() => router.push(RouteEnum.FOLDER_SELECTION)}
          >
            {t('task.chooseFolder')}
          </Button>
        }
      />
    );
  }

  const imageUrl = topic?.imageUrl || topic?.topicImageUrl || folder.imageUrl;

  return (
    <StepRow
      title={t('learnStep')}
      note={place}
      image={
        <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-primary-strong">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <Icons name="layers" className="size-5" />
          )}
        </span>
      }
      action={
        <Button variant="secondary" onClick={onLearn}>
          {t('learnStepAction')}
        </Button>
      }
    />
  );
}
