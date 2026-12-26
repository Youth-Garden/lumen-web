import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { vocabularyService } from '@/services/vocabulary';
import en from '@/shared/i18n/messages/en.json';
import viMessages from '@/shared/i18n/messages/vi.json';
import { ApiError } from '@lumen/shared-api';

import { CreateFolderDialog } from '../create-folder-dialog';
import { EditFolderDialog } from '../edit-folder-dialog';

const saved = { code: 'SUCCESS', message: '', data: undefined };
const folder = { folderId: 'f1', name: 'Travel', description: 'Trips' };

describe('folder dialogs', () => {
  const updateFolder = vi.spyOn(vocabularyService, 'updateFolder');
  const createFolder = vi.spyOn(vocabularyService, 'createFolder');
  const onDismiss = vi.fn();

  const show = (element: ReactElement, locale: 'en' | 'vi' = 'en') =>
    render(
      <NextIntlClientProvider
        locale={locale}
        messages={locale === 'en' ? en : viMessages}
      >
        <QueryClientProvider client={new QueryClient()}>
          {element}
        </QueryClientProvider>
      </NextIntlClientProvider>,
    );

  const showEdit = () =>
    show(<EditFolderDialog isOpen onDismiss={onDismiss} data={folder} />);

  const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  const save = (label = en.Vocabulary.Folders.saveFolder) =>
    fireEvent.click(screen.getByText(label));

  beforeEach(() => {
    vi.clearAllMocks();
    updateFolder.mockResolvedValue(saved);
    createFolder.mockResolvedValue({ ...saved, data: { id: 'f2' } });
  });

  afterEach(cleanup);

  it('should send only the name when only the name changes', async () => {
    showEdit();

    type(en.Vocabulary.Folders.folderName, '  Holidays ');
    save();

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(updateFolder.mock.calls).toEqual([['f1', { name: 'Holidays' }]]);
  });

  it('should remove the description when it is cleared', async () => {
    showEdit();

    type(en.Vocabulary.Folders.folderDescription, '');
    save();

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(updateFolder.mock.calls).toEqual([['f1', { description: null }]]);
  });

  it('should close without a request when nothing changes', async () => {
    showEdit();

    save();

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(updateFolder).not.toHaveBeenCalled();
  });

  it('should stay open and mark the field when the API refuses it', async () => {
    updateFolder.mockRejectedValue(
      new ApiError(
        'Validation error',
        { errors: [{ field: 'name', message: 'bad' }] },
        true,
        400,
      ),
    );
    showEdit();

    type(en.Vocabulary.Folders.folderName, 'Holidays');
    save();

    expect(
      await screen.findByText(en.Vocabulary.Folders.validation.rejected),
    ).toBeTruthy();
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('should accept a name of one character when creating a folder', async () => {
    show(<CreateFolderDialog isOpen onDismiss={onDismiss} />);

    type(en.Vocabulary.Folders.folderName, 'A');
    save();

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(createFolder).toHaveBeenCalledWith({ name: 'A', description: '' });
  });

  it.each([
    ['folderName', '   ', 'Hãy nhập tên thư mục.'],
    ['folderName', 'x'.repeat(101), 'Tên dài tối đa 100 ký tự.'],
    ['folderDescription', 'x'.repeat(501), 'Mô tả dài tối đa 500 ký tự.'],
  ] as const)(
    'should explain in Vietnamese when %s is not valid',
    async (label, value, message) => {
      show(<CreateFolderDialog isOpen onDismiss={onDismiss} />, 'vi');
      const texts = viMessages.Vocabulary.Folders;

      type(texts[label], value);
      save(texts.saveFolder);

      expect(await screen.findByText(message)).toBeTruthy();
      expect(createFolder).not.toHaveBeenCalled();
    },
  );
});
