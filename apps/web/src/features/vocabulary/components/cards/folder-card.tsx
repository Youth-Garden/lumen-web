'use client';

import { useTranslations } from 'next-intl';

import { getFolderCoverUrl } from '@/features/vocabulary/utils';
import type { Folder } from '@/services/vocabulary';
import { useLocale } from '@/shared/hooks';
import { Link } from '@/shared/i18n/routing';
import { Badge } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';
import { i18nText } from '@lumen/utils';
import Image from 'next/image';

interface FolderCardProps {
  folder: Folder;
  isActive: boolean;
  isUserFolder?: boolean;
  href?: string;
  onSelectFolder?: (folderId: string) => void;
  onViewFolderWords?: (folderId: string) => void;
}

export function FolderCard({
  folder,
  isActive,
  href,
  onSelectFolder,
  onViewFolderWords,
}: FolderCardProps) {
  const t = useTranslations('Vocabulary.Folders');
  const locale = useLocale();
  const folderDisplayName = i18nText(folder.name, locale);

  const coverUrl = folder.imageUrl || getFolderCoverUrl(folder.id);

  const totalWords = folder.wordCount;
  const learnedCount = folder.learnedCount ?? 0;
  const dueCount = folder.dueCount ?? 0;

  const handleClick = () => {
    if (onSelectFolder) {
      onSelectFolder(folder.id);
    } else if (onViewFolderWords) {
      onViewFolderWords(folder.id);
    }
  };

  const cardClassName =
    'relative overflow-hidden rounded-2xl h-36 sm:h-40 p-3.5 flex flex-col justify-between select-none cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md border-none max-w-sm w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

  const cardContent = (
    <>
      <div className="absolute inset-0 w-full h-full bg-muted overflow-hidden pointer-events-none">
        <Image
          src={coverUrl}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 260px"
          className="object-cover object-right"
        />
      </div>

      {/* TOP: Active indicator badge on top right */}
      <div className="relative z-10 flex items-start justify-end pointer-events-none w-full min-h-[22px]">
        {isActive && (
          <Badge variant="solid" size="sm">
            {t('activeBadge')}
          </Badge>
        )}
      </div>

      {/* black/60 keeps white text above 4.5:1 even over a white cover */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start gap-1.5 bg-black/60 px-3.5 pb-3.5 pt-1 pointer-events-none">
        <div className="absolute inset-x-0 bottom-full h-8 bg-gradient-to-t from-black/60 to-transparent" />
        <h4 className="text-white font-extrabold text-sm sm:text-base leading-snug line-clamp-2 break-words">
          {folderDisplayName}
        </h4>

        {/* Stats Pill: [✓] learned/total   [clock] due */}
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold shadow-sm">
          <div className="flex items-center gap-1 text-emerald-400">
            <Icons name="check" className="w-3 h-3 stroke-[2.5]" />
            <span className="text-white">
              {learnedCount}/{totalWords}
            </span>
          </div>

          <span className="w-1 h-1 rounded-full bg-white/30" />

          <div className="flex items-center gap-1 text-amber-400">
            <Icons name="review" className="w-3 h-3" />
            <span className="text-white">{dueCount}</span>
          </div>
        </div>
      </div>
    </>
  );

  if (href && !onSelectFolder) {
    return (
      <Link href={href} className={cn(cardClassName)}>
        {cardContent}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={onSelectFolder ? isActive : undefined}
      className={cn(cardClassName)}
    >
      {cardContent}
    </button>
  );
}
