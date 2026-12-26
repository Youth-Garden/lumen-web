import { useTranslations } from 'use-intl';

import { Badge } from '@lumen/uikit/components';
import { Icons, type IconName } from '@lumen/uikit/icons';

import { TranslationStatus } from '@/services/vocabulary';

interface TranslationStatusBadgeProps {
  status: TranslationStatus | null;
}

const STATUS_STYLE: Record<
  TranslationStatus,
  {
    variant: 'success' | 'warning' | 'secondary' | 'destructive';
    icon: IconName;
  }
> = {
  [TranslationStatus.HUMAN_REVIEWED]: { variant: 'success', icon: 'check' },
  [TranslationStatus.AI_UNREVIEWED]: { variant: 'warning', icon: 'sparkles' },
  [TranslationStatus.SOURCED]: { variant: 'secondary', icon: 'book' },
  [TranslationStatus.AI_REJECTED]: {
    variant: 'destructive',
    icon: 'alert-circle',
  },
};

export function TranslationStatusBadge({
  status,
}: TranslationStatusBadgeProps) {
  const t = useTranslations('Vocabulary');

  if (!status) {
    return (
      <Badge variant="outline" size="sm">
        {t('status.UNKNOWN')}
      </Badge>
    );
  }

  const config = STATUS_STYLE[status];

  return (
    <Badge variant={config.variant} size="sm" className="gap-1">
      <Icons name={config.icon} aria-hidden="true" className="size-3" />
      <span>{t(`status.${status}`)}</span>
    </Badge>
  );
}
