import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps, ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SaveToFolderSheet } from '@/features/vocabulary/components/dialogs/save-to-folder-sheet';
import { SwitchFolderDialog } from '@/features/vocabulary/components/dialogs/switch-folder-dialog';
import { studyService } from '@/services/study';
import { vocabularyKeys, vocabularyService } from '@/services/vocabulary';
import messages from '@/shared/i18n/messages/en.json';

import { DueWordsPage } from '../due-words-page';
import { FolderListPage } from '../folder-list-page';
import { FolderSelectionPage } from '../folder-selection-page';
import { VocabularyListPage } from '../vocabulary-list-page';

vi.mock('@/shared/i18n/routing', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'>) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => '/en/vocabulary',
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

const TITLE = messages.Error.loadFailedTitle;
const emptyResponse = <T,>(data: T) => ({ success: true, data }) as never;

describe('lists that cannot be loaded', () => {
  let queryClient: QueryClient;

  const show = (element: ReactElement) =>
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <QueryClientProvider client={queryClient}>
          {element}
        </QueryClientProvider>
      </NextIntlClientProvider>,
    );

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    vi.spyOn(vocabularyService, 'getOverview').mockResolvedValue(
      emptyResponse(undefined),
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const dialogProps = { isOpen: true, onDismiss: vi.fn() };

  it.each([
    ['folder list', <FolderListPage key="list" />],
    ['folder choice', <FolderSelectionPage key="choice" />],
    [
      'switch folder dialog',
      <SwitchFolderDialog key="switch" {...dialogProps} />,
    ],
    [
      'save to folder sheet',
      <SaveToFolderSheet key="save" {...dialogProps} data={{ wordId: 'w' }} />,
    ],
  ])(
    'should show an error, then load after a retry: %s',
    async (_name, element) => {
      const listFolders = vi
        .spyOn(vocabularyService, 'listFolders')
        .mockRejectedValueOnce(new Error('Network Error'))
        .mockResolvedValue(emptyResponse([]));
      show(element);

      await screen.findByText(TITLE);
      expect(
        screen.queryByText(messages.Vocabulary.Folders.noCustomFolders),
      ).toBeNull();

      fireEvent.click(screen.getByText(messages.Error.tryAgain));
      await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
      expect(listFolders).toHaveBeenCalledTimes(2);
    },
  );

  it('should show an error instead of an empty word list', async () => {
    vi.spyOn(vocabularyService, 'listWords').mockRejectedValue(
      new Error('500'),
    );
    show(<VocabularyListPage />);

    await screen.findByText(TITLE);
    expect(screen.queryByText(messages.Vocabulary.List.noResults)).toBeNull();
  });

  it('should show an error instead of an empty due list', async () => {
    vi.spyOn(studyService, 'getQueue')
      .mockRejectedValue(new Error('500'));
    show(<DueWordsPage />);

    await screen.findByText(TITLE);
  });

  it('should keep the folders on screen when a reload fails', async () => {
    vi.spyOn(vocabularyService, 'listFolders')
      .mockResolvedValueOnce(
        emptyResponse([
          { id: 'f', name: { en: 'Alpha' }, isSystem: false, wordCount: 1 },
        ]),
      )
      .mockRejectedValue(new Error('500'));
    show(<FolderSelectionPage />);
    await screen.findByText('Alpha');

    await act(() =>
      queryClient.refetchQueries({ queryKey: vocabularyKeys.folders() }),
    );

    expect(queryClient.getQueryState(vocabularyKeys.folders())?.status).toBe(
      'error',
    );
    expect(screen.queryByText('Alpha')).not.toBeNull();
    expect(screen.queryByText(TITLE)).toBeNull();
  });
});
