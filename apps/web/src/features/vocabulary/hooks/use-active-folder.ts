'use client';

import { useLocalStorage } from '@lumen/hooks';

import { useVocabularyFolders } from './use-vocabulary';

/** The folder chosen for learning; the first one until the learner picks another. */
export const useActiveFolder = () => {
  const query = useVocabularyFolders();
  const [selectedFolderId, setSelectedFolderId] = useLocalStorage<
    string | null
  >('lumen_selected_folder_id', null);

  const folders = query.data?.data;
  const activeFolder =
    folders?.find((folder) => folder.id === selectedFolderId) ??
    folders?.[0] ??
    null;

  return { ...query, folders, activeFolder, setSelectedFolderId };
};
