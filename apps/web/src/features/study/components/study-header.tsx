'use client';

import { Button, IconButton } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

interface StudyHeaderProps {
  progressPercent: number;
  showShortcuts: boolean;
  pendingCount?: number;
  onToggleShortcuts: () => void;
  onSaveAndClose: () => void;
  onOpenSettings: () => void;
}

export function StudyHeader({
  progressPercent,
  showShortcuts,
  pendingCount = 0,
  onToggleShortcuts,
  onSaveAndClose,
  onOpenSettings,
}: StudyHeaderProps) {
  const t = useTranslations('Vocabulary.Study');

  return (
    <header className="relative w-full h-14 flex items-center justify-between px-4 sm:px-8 shrink-0">
      <div className="flex items-center gap-2 z-10">
        <IconButton
          type="button"
          onClick={onSaveAndClose}
          title={t('leaveSession')}
          aria-label={t('leaveSession')}
        >
          <Icons name="close" className="w-4 h-4" />
        </IconButton>

        <Button
          variant="ghost"
          size="xs"
          type="button"
          onClick={onToggleShortcuts}
          className="hidden md:inline-flex"
        >
          {showShortcuts ? t('hideShortcuts') : t('showShortcuts')}
        </Button>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 w-full max-w-[200px] sm:max-w-[340px] md:max-w-[440px] px-2 pointer-events-none">
        <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-primary-strong rounded-full"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 z-10">
        {pendingCount > 0 && (
          <div
            role="status"
            aria-label={t('waitingResultsLabel', { count: pendingCount })}
            className="inline-flex items-center gap-1.5 rounded-full bg-muted/70 px-2.5 py-1 text-xs font-medium text-muted-foreground"
          >
            <Icons name="wifi-off" className="w-3.5 h-3.5 shrink-0" />
            <span>{pendingCount}</span>
            <span className="hidden md:inline">{t('waitingShort')}</span>
          </div>
        )}

        <IconButton
          type="button"
          onClick={onOpenSettings}
          title={t('settingsTitle')}
          aria-label={t('settingsTitle')}
        >
          <Icons name="settings" className="w-4 h-4" />
        </IconButton>
      </div>
    </header>
  );
}
