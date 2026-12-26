import { usePageTitleStore } from '@/store';
import { useDocumentTitle } from '@lumen/hooks';
import { useEffect } from 'react';

export function usePageTitle(title: string) {
  useDocumentTitle(title ? `${title} | Lumen` : 'Lumen');

  useEffect(() => {
    usePageTitleStore.setState({ title });
  }, [title]);
}
