import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { NextIntlClientProvider } from 'next-intl';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '@/services/auth';
import { useApiErrorListener } from '@/shared/components/providers/updater/hooks/use-api-error-listener';
import en from '@/shared/i18n/messages/en.json';
import viMessages from '@/shared/i18n/messages/vi.json';
import { useAuthStore } from '@/store/auth.store';

import LoginPage from '../login-page';

const { push, toastError, adapter } = vi.hoisted(() => ({
  push: vi.fn(),
  toastError: vi.fn(),
  adapter: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn() } }));
vi.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }: PropsWithChildren) => children,
  useGoogleLogin:
    ({ onSuccess }: { onSuccess: (response: object) => void }) =>
    () =>
      onSuccess({ access_token: 'google-token' }),
}));

const answer = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: object,
) => {
  const response = { config, status, data, statusText: '', headers: {} };
  if (status >= 400) {
    throw new AxiosError('failed', undefined, config, null, response);
  }
  return response;
};

const failSignIn = (status: number, code: string, message: string) =>
  adapter.mockImplementation(async (config: InternalAxiosRequestConfig) =>
    config.url?.endsWith('/send')
      ? answer(config, 200, {})
      : answer(config, status, { code, message }),
  );

function ApiErrors() {
  useApiErrorListener();
  return null;
}

const show = (locale: 'en' | 'vi') =>
  render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === 'en' ? en : viMessages}
    >
      <LoginPage />
      <ApiErrors />
    </NextIntlClientProvider>,
  );

async function signInWithCode(texts: typeof en) {
  fireEvent.change(screen.getByLabelText(texts.Auth.Login.email), {
    target: { value: 'learner@example.com' },
  });
  fireEvent.click(screen.getByText(texts.Auth.Login.sendCode));
  fireEvent.change(await screen.findByLabelText(texts.Auth.Login.otp), {
    target: { value: '123456' },
  });
  fireEvent.click(screen.getByText(texts.Auth.Login.verify));
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    Reflect.get(authService, 'axiosInstance').defaults.adapter = adapter;
  });

  afterEach(cleanup);

  it.each([
    ['en', en],
    ['vi', viMessages],
  ] as const)(
    'should show one message in %s and stay when the account is locked',
    async (locale, texts) => {
      failSignIn(403, 'AUTH_ACCOUNT_LOCKED', 'This account is locked');
      show(locale);

      await signInWithCode(texts);

      const alert = await screen.findByRole('alert');
      expect(alert.textContent).toBe(texts.Auth.Login.accountLocked);
      expect(toastError).not.toHaveBeenCalled();
      expect(push).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['en', en],
    ['vi', viMessages],
  ] as const)(
    'should ask for the code email in %s when the page is in that language',
    async (locale, texts) => {
      failSignIn(401, 'AUTH_INVALID_CREDENTIALS', 'Invalid email or OTP');
      show(locale);

      await signInWithCode(texts);

      expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
        email: 'learner@example.com',
        language: locale,
      });
    },
  );

  it('should show one message when Google signs in to a locked account', async () => {
    failSignIn(403, 'AUTH_ACCOUNT_LOCKED', 'This account is locked');
    show('en');

    fireEvent.click(screen.getByText('Google'));

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(toastError).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('should suggest email when Google sign-in is refused', async () => {
    failSignIn(401, 'AUTH_INVALID_CREDENTIALS', 'Invalid email or OTP');
    show('vi');

    fireEvent.click(screen.getByText('Google'));

    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(toastError.mock.calls[0][0]).toBe(
      viMessages.Error.googleSignInRefused,
    );
  });

  it.each([
    ['en', en],
    ['vi', viMessages],
  ] as const)(
    'should only show the toast in %s when the code is wrong',
    async (locale, texts) => {
      failSignIn(401, 'AUTH_INVALID_CREDENTIALS', 'Invalid email or OTP');
      show(locale);

      await signInWithCode(texts);

      await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
      expect(toastError.mock.calls[0][0]).toBe(texts.Error.wrongSignInCode);
      expect(screen.queryByText(texts.Auth.Login.accountLocked)).toBeNull();
    },
  );
});
