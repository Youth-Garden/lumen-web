import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'use-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  MediaErrorCode,
  MediaKind,
  MediaPreset,
  mediaService,
} from '@/services/media';
import { Permission } from '@/shared/enums';
import en from '@/shared/i18n/messages/en.json';
import { ApiError } from '@lumen/shared-api';

import { MediaUploadPanel } from '../components/media-upload-panel';
import { getAllowedMediaPresets } from '../utils/media-presets';

const mockPermissions = new Set<Permission>();

vi.mock('@/shared/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/hooks')>();
  return {
    ...actual,
    useAccess: () => ({
      data: {
        roles: [],
        permissions: Array.from(mockPermissions),
      },
    }),
    useCan: () => (permission: Permission) => mockPermissions.has(permission),
  };
});

describe('ADM-FE-07 media upload & presets', () => {
  beforeEach(() => {
    mockPermissions.clear();
    vi.restoreAllMocks();
  });

  it('should allow only BANNER_IMAGE for a Marketing account (AC-308, AC-360)', () => {
    const marketingPerms = new Set<Permission>([
      Permission.MEDIA_READ,
      Permission.MEDIA_UPLOAD,
      Permission.BANNER_UPDATE,
    ]);

    expect(getAllowedMediaPresets(marketingPerms, MediaKind.IMAGE)).toEqual([
      MediaPreset.BANNER_IMAGE,
    ]);
    expect(getAllowedMediaPresets(marketingPerms, MediaKind.AUDIO)).toEqual([]);
  });

  it('should refuse uploading without a chosen purpose when multiple presets are allowed (AC-360)', () => {
    mockPermissions.add(Permission.MEDIA_UPLOAD);
    mockPermissions.add(Permission.VOCABULARY_UPDATE);
    mockPermissions.add(Permission.FOLDER_UPDATE);

    const uploadSpy = vi.spyOn(mediaService, 'uploadMedia');
    const queryClient = new QueryClient();

    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale="en" messages={en}>
          <MediaUploadPanel kind={MediaKind.IMAGE} />
        </IntlProvider>
      </QueryClientProvider>,
    );

    const fileInput = container.querySelector('input[type="file"]')!;
    const file = new File(['abc'], 'photo.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(uploadSpy).not.toHaveBeenCalled();
    expect(
      screen.getByText(en.Media.upload.purposeRequired),
    ).toBeInTheDocument();
  });

  it('should keep succeeded uploads and allow retrying a failed upload (AC-307)', async () => {
    mockPermissions.add(Permission.MEDIA_UPLOAD);
    mockPermissions.add(Permission.VOCABULARY_UPDATE);

    let failFirst = true;
    const uploadSpy = vi
      .spyOn(mediaService, 'uploadMedia')
      .mockImplementation(async (file) => {
        if (file.name === 'bad.png' && failFirst) {
          failFirst = false;
          throw new ApiError(
            'invalid',
            { code: MediaErrorCode.INVALID_FILE },
            true,
            400,
          );
        }
        return {
          statusCode: 201,
          code: 'OK',
          message: 'ok',
          data: {
            id: `id-${file.name}`,
            kind: MediaKind.IMAGE,
            preset: MediaPreset.WORD_IMAGE,
            url: `/media/${file.name}`,
            fileName: file.name,
            mimeType: 'image/webp',
            bytes: 1024,
            width: 512,
            height: 512,
            createdAt: new Date().toISOString(),
            isUsed: false,
          },
        };
      });

    const queryClient = new QueryClient();
    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale="en" messages={en}>
          <MediaUploadPanel
            kind={MediaKind.IMAGE}
            fixedPreset={MediaPreset.WORD_IMAGE}
          />
        </IntlProvider>
      </QueryClientProvider>,
    );

    const fileInput = container.querySelector('input[type="file"]')!;
    const goodFile = new File(['ok'], 'good.png', { type: 'image/png' });
    const badFile = new File(['bad'], 'bad.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [goodFile, badFile] } });

    await waitFor(() => {
      expect(screen.getByText(en.Media.errors.invalidFile)).toBeInTheDocument();
    });
    expect(screen.getByText(/good\.png/)).toBeInTheDocument();
    expect(uploadSpy).toHaveBeenCalledTimes(2);

    fireEvent.click(
      screen.getByRole('button', { name: en.Media.upload.retry }),
    );
    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledTimes(3);
    });
  });
});
