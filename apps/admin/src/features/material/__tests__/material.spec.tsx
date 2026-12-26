import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'use-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { materialService } from '@/services/material';
import { CefrLevel, TranslationStatus } from '@/services/vocabulary';
import { Permission } from '@/shared/enums';
import en from '@/shared/i18n/messages/en.json';

import { MaterialEditorPage } from '../pages/material-editor-page';

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    useBlocker: vi.fn(),
  };
});

vi.mock('@/shared/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/hooks')>();
  return {
    ...actual,
    useCan: () => (permission: Permission) =>
      permission === Permission.MATERIAL_UPDATE ||
      permission === Permission.MATERIAL_READ,
    usePageTitle: vi.fn(),
  };
});

describe('ADM-FE-10 MaterialEditorPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should keep English transcript read-only and save without approving, then approve in one step (AC-311, AC-312)', async () => {
    vi.spyOn(materialService, 'getMaterialDetail').mockResolvedValue({
      code: 'OK',
      message: 'ok',
      data: {
        id: 'mat-1',
        title: { en: 'At the cafe', vi: 'Ở quán cà phê' },
        description: null,
        level: CefrLevel.A2,
        audioUrl: '/audio/dictation/cafe.mp3',
        translationStatus: TranslationStatus.AI_UNREVIEWED,
        sources: null,
        version: 2,
        sentences: [
          {
            id: 'sent-1',
            orderIndex: 0,
            startTime: 0,
            endTime: 3,
            text: 'May I have a coffee?',
            translation: 'Cho tôi một ly cà phê?',
          },
        ],
      },
    });

    const updateSpy = vi
      .spyOn(materialService, 'updateMaterial')
      .mockResolvedValue({
        code: 'OK',
        message: 'ok',
        data: { version: 3 },
      });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale="en" messages={en}>
          <MaterialEditorPage materialId="mat-1" />
        </IntlProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('May I have a coffee?')).toBeInTheDocument();

    // Approve button visible when clean
    fireEvent.click(
      screen.getByRole('button', { name: en.Material.editor.approveLesson }),
    );
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        'mat-1',
        expect.objectContaining({ approve: true, version: 2 }),
      );
    });

    // Editing sentence translation hides Approve and saves with approve: false
    const sentenceInput = screen.getByLabelText(
      'Vietnamese translation for sentence 1',
    );
    fireEvent.change(sentenceInput, {
      target: { value: 'Tôi có thể gọi một ly cà phê không?' },
    });

    expect(
      screen.queryByRole('button', { name: en.Material.editor.approveLesson }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: en.Material.editor.save }),
    );
    await waitFor(() => {
      expect(updateSpy).toHaveBeenLastCalledWith(
        'mat-1',
        expect.objectContaining({
          approve: false,
          sentences: [
            { id: 'sent-1', vi: 'Tôi có thể gọi một ly cà phê không?' },
          ],
        }),
      );
    });
  });
});
