'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

import { FolderSelectionView } from '@/features/study/components/folder-selection-view';
import { CreateFolderDialog } from '@/features/vocabulary/components/dialogs/create-folder-dialog';
import { useActiveFolder } from '@/features/vocabulary/hooks';
import { RouteEnum } from '@/shared/constants';
import { useSetBreadcrumb } from '@/shared/hooks';
import { formatUrl } from '@lumen/shared-api';
import { usePortal } from '@lumen/uikit/portal';

export function FolderSelectionPage() {
  const t = useTranslations('Vocabulary.Folders');
  const router = useRouter();
  const {
    folders,
    activeFolder,
    isLoading,
    isLoadingError,
    refetch,
    setSelectedFolderId,
  } = useActiveFolder();
  const [presentCreateFolder] = usePortal(CreateFolderDialog);

  useSetBreadcrumb(
    useMemo(
      () => [
        { label: t('title'), href: RouteEnum.VOCABULARY },
        { label: t('selectFolderTitle') },
      ],
      [t],
    ),
  );

  const handleSelectFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
    router.push(RouteEnum.VOCABULARY);
  };

  const handleViewFolder = (folderId: string) => {
    router.push(formatUrl(RouteEnum.FOLDER_DETAIL, { id: folderId }));
  };

  const handleBackToDashboard = () => {
    router.push(RouteEnum.VOCABULARY);
  };

  return (
    <FolderSelectionView
      activeFolderId={activeFolder?.id ?? null}
      allFolders={folders ?? []}
      isLoading={isLoading}
      isLoadingError={isLoadingError}
      onRetry={refetch}
      onSelectFolder={handleSelectFolder}
      onBackToDashboard={handleBackToDashboard}
      onCreateFolder={() => presentCreateFolder()}
      onViewFolderWords={handleViewFolder}
    />
  );
}
