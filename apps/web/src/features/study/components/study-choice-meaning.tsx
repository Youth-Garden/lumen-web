'use client';

import { Badge } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'next-intl';
import { MasteryFlowerBadge } from '@/features/vocabulary/components/mastery/mastery-flower-badge';
import type { StudyQueueItem } from '@/features/study/types/study.types';

interface StudyChoiceMeaningProps {
  item: StudyQueueItem;
  masteryLevel: number;
  learningStep?: number;
  selectedIndex: number | null;
  isPlayingAudio: boolean;
  showShortcuts?: boolean;
  onPlayAudio: () => void;
  onSelectOption: (index: number) => void;
  onOpenMastery: () => void;
}

export function StudyChoiceMeaning({
  item,
  masteryLevel,
  learningStep = 0,
  selectedIndex,
  isPlayingAudio,
  showShortcuts = true,
  onPlayAudio,
  onSelectOption,
  onOpenMastery,
}: StudyChoiceMeaningProps) {
  const t = useTranslations('Vocabulary.Study');
  const options = item.options || [];

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center animate-in fade-in-50 duration-200">
      <div className="w-full flex items-center justify-between mb-6 px-1">
        <div className="space-y-1">
          {item.isReviewingFailed && (
            <Badge variant="warning" size="sm" className="gap-1.5 mb-1">
              <Icons name="trending-down" className="w-3.5 h-3.5" />
              <span>{t('frequentlyMissedTag')}</span>
            </Badge>
          )}
          <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
            {t('chooseMeaning')}
          </h2>
        </div>

        <MasteryFlowerBadge
          level={masteryLevel}
          learningStep={learningStep}
          onClick={onOpenMastery}
        />
      </div>

      <div className="my-6 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onPlayAudio}
          className={
            'w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer ' +
            (isPlayingAudio
              ? 'bg-primary text-primary-foreground scale-105 ring-4 ring-primary/30'
              : 'bg-primary text-primary-foreground hover:bg-primary/90')
          }
          title={
            showShortcuts ? t('audioListenHintShortcut') : t('audioListenHint')
          }
        >
          <Icons name="volume-2" className="w-10 h-10" />
        </button>

        <span className="text-xs text-muted-foreground font-medium">
          {showShortcuts ? t('audioListenHintShortcut') : t('audioListenHint')}
        </span>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
        {options.map((option, index) => {
          const isSelected = selectedIndex === index;
          const isAnswered = selectedIndex !== null;
          const isCorrect = option.isCorrect;

          let bgClass =
            'bg-card hover:bg-muted/70 active:scale-[0.99] cursor-pointer';
          if (isSelected) {
            bgClass = isCorrect
              ? 'bg-emerald-500/10 dark:bg-emerald-500/20 cursor-default'
              : 'bg-rose-500/10 dark:bg-rose-500/20 cursor-default';
          } else if (isAnswered) {
            bgClass = 'bg-card opacity-50 cursor-default';
          }

          return (
            <button
              key={option.id + '_' + index}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelectOption(index)}
              className={`relative flex flex-col justify-between p-5 rounded-2xl text-left transition-colors select-none ${bgClass}`}
            >
              <div>
                {option.subLabel && (
                  <span className="italic text-xs mr-1 text-muted-foreground">
                    {option.subLabel}
                  </span>
                )}
                <span className="text-sm sm:text-base font-bold line-clamp-2 text-foreground">
                  {option.label}
                </span>
              </div>

              <span className="text-xs font-semibold mt-3 text-muted-foreground">
                {t('pressKeyHint', { key: (index + 1).toString() })}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
