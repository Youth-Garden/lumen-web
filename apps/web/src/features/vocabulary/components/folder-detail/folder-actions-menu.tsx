'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { usePortal } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

import {
  ConfirmDeleteFolderDialog,
  type ConfirmDeleteFolderData,
} from '@/features/vocabulary/components/dialogs/confirm-delete-folder-dialog';
import {
  EditFolderDialog,
  type EditFolderData,
} from '@/features/vocabulary/components/dialogs/edit-folder-dialog';
import { RouteEnum } from '@/shared/constants';

export function FolderActionsMenu({
  folderId,
  name,
  description,
}: EditFolderData) {
  const t = useTranslations('Vocabulary.Folders');
  const router = useRouter();
  const [presentEdit] = usePortal<EditFolderData>(EditFolderDialog);
  const [presentDeleteConfirm] = usePortal<ConfirmDeleteFolderData>(
    ConfirmDeleteFolderDialog,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center justify-center size-9 rounded-2xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        aria-label={t('folderActions')}
      >
        <Icons name="more-horizontal" className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuItem
          onClick={() => presentEdit({ folderId, name, description })}
          className="cursor-pointer"
        >
          <Icons name="edit" className="mr-2 h-4 w-4" />
          <span>{t('editFolder')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() =>
            presentDeleteConfirm({
              folderId,
              folderName: name,
              onSuccess: () => router.push(RouteEnum.VOCABULARY),
            })
          }
          className="cursor-pointer"
        >
          <Icons name="trash-2" className="mr-2 h-4 w-4" />
          <span>{t('deleteFolder')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
