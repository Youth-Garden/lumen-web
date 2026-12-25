'use client';

import { useTranslations } from 'next-intl';

import { RouteEnum } from '@/shared/constants';
import { useLocale } from '@/shared/hooks';
import { formatUrl } from '@lumen/shared-api';
import { i18nText } from '@lumen/utils';
import type { Folder } from '@/services/vocabulary';
import { Button, Skeleton } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useMemo } from 'react';
import { FolderCard } from './folder-card';

interface FolderCatalogSectionProps {
  folders: Folder[];
  activeFolderId: string | null;
  isLoading?: boolean;
  onViewFolder?: (folderId: string) => void;
  onCreateFolder?: () => void;
}

export function FolderCatalogSection({
  folders,
  activeFolderId,
  isLoading = false,
  onViewFolder,
  onCreateFolder,
}: FolderCatalogSectionProps) {
  const t = useTranslations('Vocabulary.Folders');
  const locale = useLocale();

  const { userFolders, categorizedGroups } = useMemo(() => {
    const userList: Folder[] = [];
    const catMap = new Map<string, Folder[]>();

    folders.forEach((folderItem) => {
      const localizedCategory = i18nText(folderItem.category, locale).trim();

      if (
        !folderItem.isSystem ||
        !localizedCategory ||
        localizedCategory === 'Cá nhân' ||
        localizedCategory === 'Personal'
      ) {
        userList.push(folderItem);
      } else {
        if (!catMap.has(localizedCategory)) catMap.set(localizedCategory, []);
        catMap.get(localizedCategory)!.push(folderItem);
      }
    });

    return {
      userFolders: userList,
      categorizedGroups: Array.from(catMap.entries()),
    };
  }, [folders, locale]);

  const hasUserFolders = !isLoading && userFolders.length > 0;

  return (
    <div className="space-y-6 w-full relative">
      {/* 1. User Folders — only render when user has folders or still loading */}
      {(isLoading || hasUserFolders) && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                {t('myFolders')}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('myFoldersSubtitle')}
              </p>
            </div>

            {onCreateFolder && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCreateFolder}
                className="gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Icons name="plus" className="h-3.5 w-3.5" />
                <span>{t('createFolder')}</span>
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-36 w-full rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {userFolders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  isActive={folder.id === activeFolderId}
                  isUserFolder={true}
                  href={formatUrl(RouteEnum.FOLDER_DETAIL, { id: folder.id })}
                  onViewFolderWords={onViewFolder}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Categorized Folders (e.g. TOEIC, IELTS, etc.) */}
      {categorizedGroups.map(([categoryName, groupFolders], idx) => (
        <div key={categoryName} className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                {categoryName}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('systemFoldersSubtitle')}
              </p>
            </div>

            {/* Show Create Folder on first category row when user has no custom folders */}
            {idx === 0 && !hasUserFolders && !isLoading && onCreateFolder && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCreateFolder}
                className="gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Icons name="plus" className="h-3.5 w-3.5" />
                <span>{t('createFolder')}</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {groupFolders.map((folder) => (
              <FolderCard
                key={folder.id}
                folder={folder}
                isActive={folder.id === activeFolderId}
                isUserFolder={false}
                href={formatUrl(RouteEnum.FOLDER_DETAIL, { id: folder.id })}
                onViewFolderWords={onViewFolder}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
