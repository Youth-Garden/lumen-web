'use client';

import { useToggle } from '@lumen/hooks';
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Input,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { PortalProps } from '@lumen/uikit/portal';
import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';
import React from 'react';
import { toast } from 'sonner';
import {
  useProgressDashboard,
  useUpdateProgressSettings,
} from '../hooks/use-progress-dashboard';

type PresetGoalKey = '15' | '30' | '45' | '60';
type GoalOptionKey = PresetGoalKey | 'custom';

interface GoalTierConfig {
  key: PresetGoalKey;
  minutes: number;
  titleKey: 'goalCasual' | 'goalStandard' | 'goalAccelerated' | 'goalIntensive';
  descKey:
    | 'goalCasualDesc'
    | 'goalStandardDesc'
    | 'goalAcceleratedDesc'
    | 'goalIntensiveDesc';
  isPopular?: boolean;
}

const GOAL_TIERS: GoalTierConfig[] = [
  {
    key: '15',
    minutes: 15,
    titleKey: 'goalCasual',
    descKey: 'goalCasualDesc',
  },
  {
    key: '30',
    minutes: 30,
    titleKey: 'goalStandard',
    descKey: 'goalStandardDesc',
    isPopular: true,
  },
  {
    key: '45',
    minutes: 45,
    titleKey: 'goalAccelerated',
    descKey: 'goalAcceleratedDesc',
  },
  {
    key: '60',
    minutes: 60,
    titleKey: 'goalIntensive',
    descKey: 'goalIntensiveDesc',
  },
];

const GOAL_OPTIONS: GoalOptionKey[] = [
  ...GOAL_TIERS.map((tier) => tier.key),
  'custom',
];

export function DailyGoalDialog({ isOpen, onDismiss }: PortalProps) {
  const t = useTranslations('Dashboard.DailyGoal');
  const { data: progressData } = useProgressDashboard();
  const updateSettings = useUpdateProgressSettings();

  const [selectedGoal, setSelectedGoal] = React.useState(15);
  const [isCustom, , setIsCustom] = useToggle(false);
  const [customMinutes, setCustomMinutes] = React.useState('15');
  const baseId = React.useId();
  const optionId = (option: GoalOptionKey) => `${baseId}-goal-${option}`;
  const activeOption: GoalOptionKey = isCustom
    ? 'custom'
    : (GOAL_TIERS.find((tier) => tier.minutes === selectedGoal)?.key ?? '15');

  React.useEffect(() => {
    if (progressData?.dailyGoalMinutes) {
      const current = progressData.dailyGoalMinutes;
      setSelectedGoal(current);
      setCustomMinutes(String(current));
      const isPreset = GOAL_TIERS.some((tier) => tier.minutes === current);
      if (!isPreset) {
        setIsCustom(true);
      } else {
        setIsCustom(false);
      }
    }
  }, [progressData?.dailyGoalMinutes, isOpen]);

  const handleSaveGoal = () => {
    let finalMinutes = selectedGoal;
    if (isCustom) {
      const parsed = parseInt(customMinutes, 10);
      if (!isNaN(parsed) && parsed >= 5 && parsed <= 180) {
        finalMinutes = parsed;
      }
    }

    updateSettings.mutate(
      { dailyGoalMinutes: finalMinutes },
      {
        onSuccess: () => {
          toast.success(t('goalUpdatedSuccess'));
          onDismiss?.();
        },
      },
    );
  };

  const selectOption = (option: GoalOptionKey) => {
    if (option === 'custom') {
      setIsCustom(true);
      return;
    }
    const tier = GOAL_TIERS.find((item) => item.key === option);
    if (!tier) return;
    setSelectedGoal(tier.minutes);
    setCustomMinutes(String(tier.minutes));
    setIsCustom(false);
  };

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    option: GoalOptionKey,
  ) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      selectOption(option);
      return;
    }

    const currentIndex = GOAL_OPTIONS.indexOf(option);
    let nextIndex: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % GOAL_OPTIONS.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex =
          (currentIndex - 1 + GOAL_OPTIONS.length) % GOAL_OPTIONS.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = GOAL_OPTIONS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextOption = GOAL_OPTIONS[nextIndex];
    selectOption(nextOption);
    document.getElementById(optionId(nextOption))?.focus();
  };

  const handleDecrementMinutes = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsCustom(true);
    const val = parseInt(customMinutes, 10);
    const current = Number.isNaN(val) ? 30 : val;
    setCustomMinutes(String(Math.max(5, current - 1)));
  };

  const handleIncrementMinutes = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsCustom(true);
    const val = parseInt(customMinutes, 10);
    const current = Number.isNaN(val) ? 30 : val;
    setCustomMinutes(String(Math.min(180, current + 1)));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader align="center">
          <DialogTitle>{t('setDailyGoal')}</DialogTitle>
        </DialogHeader>

        <div
          role="radiogroup"
          aria-label={t('setDailyGoal')}
          className="flex flex-col gap-3 my-4"
        >
          <div className="grid grid-cols-2 gap-2.5">
            {GOAL_TIERS.map((tier) => {
              const isSelected = selectedGoal === tier.minutes && !isCustom;
              return (
                <Card
                  key={tier.key}
                  id={optionId(tier.key)}
                  role="radio"
                  variant="outline"
                  size="sm"
                  aria-checked={isSelected}
                  tabIndex={activeOption === tier.key ? 0 : -1}
                  onClick={() => selectOption(tier.key)}
                  onKeyDown={(event) => handleRadioKeyDown(event, tier.key)}
                  className={cn(
                    'cursor-pointer p-3 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                    isSelected
                      ? 'ring-1 ring-primary/70 bg-primary/10 dark:bg-primary/15'
                      : 'hover:bg-muted/50',
                  )}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="text-sm font-extrabold font-heading tracking-tight text-foreground">
                      {tier.minutes} {t('mins')}
                    </span>
                    {tier.isPopular && (
                      <Badge variant="subtle" size="sm">
                        {t('recommended')}
                      </Badge>
                    )}
                  </div>
                  <div className="space-y-0.5 pl-0.5">
                    <p className="text-xs font-bold text-foreground">
                      {t(tier.titleKey)}
                    </p>
                    <p className="text-xs text-muted-foreground leading-snug whitespace-normal break-words">
                      {t(tier.descKey)}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card
            id={optionId('custom')}
            role="radio"
            variant="outline"
            size="sm"
            aria-checked={isCustom}
            tabIndex={activeOption === 'custom' ? 0 : -1}
            onClick={() => selectOption('custom')}
            onKeyDown={(event) => handleRadioKeyDown(event, 'custom')}
            className={cn(
              'flex-row items-center justify-between gap-3 p-3 transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              isCustom
                ? 'ring-1 ring-primary/70 bg-primary/10 dark:bg-primary/15'
                : 'hover:bg-muted/50',
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-xl shrink-0 transition-colors',
                  isCustom
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/60 text-muted-foreground',
                )}
              >
                <Icons name="sliders" className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground block">
                  {t('customGoal')}
                </span>
                <span className="text-xs text-muted-foreground block">
                  5 - 180 {t('mins')}
                </span>
              </div>
            </div>

            <div
              className="flex items-center gap-2 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center rounded-xl bg-muted/60 p-0.5">
                <IconButton
                  type="button"
                  disabled={parseInt(customMinutes, 10) <= 5}
                  onClick={handleDecrementMinutes}
                  aria-label={t('decreaseMinutes')}
                >
                  <Icons name="minus" className="h-3.5 w-3.5" />
                </IconButton>
                <Input
                  type="number"
                  min={5}
                  max={180}
                  value={customMinutes}
                  onFocus={() => setIsCustom(true)}
                  onChange={(event) => {
                    setCustomMinutes(event.target.value);
                    setIsCustom(true);
                  }}
                  className="w-10 h-7 text-center text-xs font-bold border-none shadow-none bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus-visible:ring-0 p-0"
                  placeholder="30"
                />
                <IconButton
                  type="button"
                  disabled={parseInt(customMinutes, 10) >= 180}
                  onClick={handleIncrementMinutes}
                  aria-label={t('increaseMinutes')}
                >
                  <Icons name="plus" className="h-3.5 w-3.5" />
                </IconButton>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {t('mins')}
              </span>
            </div>
          </Card>
        </div>

        <DialogFooter>
          <Button
            onClick={handleSaveGoal}
            disabled={updateSettings.isPending}
            size="default"
          >
            <span>
              {updateSettings.isPending ? t('saving') : t('saveChanges')}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
