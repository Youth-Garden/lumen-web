import { ApiError } from '@lumen/shared-api';
import { act, renderHook } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { PropsWithChildren } from 'react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiErrorChannel } from '@/services/core';
import en from '@/shared/i18n/messages/en.json';
import viMessages from '@/shared/i18n/messages/vi.json';

import { useApiErrorListener } from '../use-api-error-listener';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const wrongCode = new ApiError(
  'Invalid email or OTP',
  { code: 'AUTH_INVALID_CREDENTIALS' },
  true,
  401,
);

describe('useApiErrorListener', () => {
  beforeEach(() => vi.mocked(toast.error).mockClear());

  it.each([
    ['vi', viMessages],
    ['en', en],
  ])(
    'should use the language of the page when it is %s',
    (locale, messages) => {
      const { unmount } = renderHook(() => useApiErrorListener(), {
        wrapper: ({ children }: PropsWithChildren) => (
          <NextIntlClientProvider locale={locale} messages={messages}>
            {children}
          </NextIntlClientProvider>
        ),
      });

      act(() => apiErrorChannel.report(wrongCode));
      act(() => apiErrorChannel.report(null));
      unmount();
      apiErrorChannel.report(null);

      expect(vi.mocked(toast.error).mock.calls).toEqual([
        [messages.Error.wrongSignInCode, { id: 'Error.wrongSignInCode' }],
        [messages.Error.networkError, { id: 'Error.networkError' }],
      ]);
    },
  );
});
