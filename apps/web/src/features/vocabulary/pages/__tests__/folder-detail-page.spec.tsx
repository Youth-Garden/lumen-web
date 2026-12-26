import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { PortalRenderer } from '@lumen/uikit/portal';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { vocabularyService } from '@/services/vocabulary';
import en from '@/shared/i18n/messages/en.json';

import { FolderDetailPage } from '../folder-detail-page';

vi.mock('@/shared/i18n/routing', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'>) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => '/en/vocabulary/folders/f1',
  useParams: () => ({ id: 'f1' }),
  useSearchParams: () => new URLSearchParams(),
}));

const texts = en.Vocabulary.Folders;
const reply = (data: unknown) =>
  ({ code: 'SUCCESS', message: '', data }) as never;

describe('FolderDetailPage', () => {
  const deleteFlashcard = vi.spyOn(vocabularyService, 'deleteFlashcard');

  const open = async (isSystem: boolean, terms: string[]) => {
    let cards = terms;
    vi.spyOn(vocabularyService, 'getFolder').mockImplementation(async () =>
      reply({
        id: 'f1',
        name: { en: 'Travel' },
        isSystem,
        wordCount: cards.length,
      }),
    );
    vi.spyOn(vocabularyService, 'getFolderTopics').mockResolvedValue(reply([]));
    vi.spyOn(vocabularyService, 'getFolderWords').mockImplementation(async () =>
      reply({
        items: cards.map((term) => ({
          id: `card-${term}`,
          flashcardId: `card-${term}`,
          wordId: `word-${term}`,
          term,
          definitions: [],
        })),
        meta: { currentPage: 1, perPage: 50, totalItems: 1, totalPages: 1 },
      }),
    );
    deleteFlashcard.mockImplementation(async (id) => {
      cards = cards.filter((term) => `card-${term}` !== id);
      return reply(undefined);
    });
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <QueryClientProvider client={new QueryClient()}>
          <FolderDetailPage />
          <PortalRenderer />
        </QueryClientProvider>
      </NextIntlClientProvider>,
    );
    await screen.findByRole('heading', { name: 'Travel' });
  };

  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it('should remove the word from the list when the learner confirms', async () => {
    await open(false, ['ticket', 'hotel']);

    fireEvent.click(screen.getAllByText('ticket')[0]);
    fireEvent.click(await screen.findByTitle(texts.removeWord));
    fireEvent.click(await screen.findByText(texts.removeWordConfirm));

    await waitFor(() => expect(screen.queryByText('ticket')).toBeNull());
    expect(deleteFlashcard).toHaveBeenCalledWith('card-ticket');
    expect(screen.getAllByText('hotel').length).toBeGreaterThan(0);
  });

  it('should offer to add words when an own folder is empty', async () => {
    await open(false, []);

    expect(screen.getByText(texts.addWords)).toBeTruthy();
    expect(screen.getByLabelText(texts.folderActions)).toBeTruthy();
  });

  it('should offer no change when the folder is a system folder', async () => {
    await open(true, ['ticket']);

    fireEvent.click(screen.getAllByText('ticket')[0]);
    await screen.findByTitle(texts.saveToFolder);

    expect(screen.queryByTitle(texts.removeWord)).toBeNull();
    expect(screen.queryByLabelText(texts.folderActions)).toBeNull();
  });
});
