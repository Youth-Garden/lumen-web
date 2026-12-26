'use client';

import { PlantMasteryRing } from '@/features/vocabulary/components/mastery/plant-mastery-ring';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';
import { PortalProps } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';

export interface MasteryFlowerDialogData {
  term?: string;
  level: number;
  learningStep?: number;
}

export function MasteryFlowerDialog({
  isOpen,
  onDismiss,
  data,
}: PortalProps<MasteryFlowerDialogData>) {
  const t = useTranslations('Vocabulary.Mastery');
  const currentLevel = data?.level ?? 0;

  const levels = [
    { level: 1, title: t('level1Title'), interval: t('level1Interval') },
    { level: 2, title: t('level2Title'), interval: t('level2Interval') },
    { level: 3, title: t('level3Title'), interval: t('level3Interval') },
    { level: 4, title: t('level4Title'), interval: t('level4Interval') },
    { level: 5, title: t('level5Title'), interval: t('level5Interval') },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{t('dialogTitle')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <PlantMasteryRing level={currentLevel} size={48} />
            <div className="space-y-0.5">
              {data?.term && (
                <p className="text-base font-bold text-foreground">
                  {data.term}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {currentLevel === 0
                  ? t('notLearnedSeed')
                  : t('currentStageLabel', {
                      level: currentLevel,
                      title: levels[currentLevel - 1]?.title ?? '',
                    })}
              </p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {t('fsrsSummary')}
          </p>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
                <th className="py-2 pr-2 font-medium">{t('tableLevel')}</th>
                <th className="py-2 px-2 font-medium">{t('tableStage')}</th>
                <th className="py-2 pl-2 text-right font-medium">
                  {t('tableNextReview')}
                </th>
              </tr>
            </thead>
            <tbody>
              {levels.map((item) => {
                const isCurrent = item.level === currentLevel;
                return (
                  <tr
                    key={item.level}
                    className={
                      isCurrent
                        ? 'border-b border-border/40 bg-primary/10 font-semibold text-foreground'
                        : 'border-b border-border/40 text-foreground'
                    }
                  >
                    <td className="py-2 pr-2">{item.level}</td>
                    <td className="py-2 px-2">{item.title}</td>
                    <td className="py-2 pl-2 text-right text-muted-foreground">
                      {item.interval}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="text-xs text-muted-foreground leading-relaxed">
            {t('fsrsRecallNote')}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
