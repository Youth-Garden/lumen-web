import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  createMemoryHistory,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useMutation } from '@tanstack/react-query';

import { Providers } from '@/providers';
import { createQueryClient } from '@/query-client';
import { homeRoute } from '@/routes/home';
import { loginRoute } from '@/routes/login';
import { rootRoute } from '@/routes/root';
import { staffRoute } from '@/routes/staff';
import { authService } from '@/services/auth';
import { CoreService } from '@/services/core';
import { watchSession } from '@/session-watcher';
import { Permission } from '@/shared/enums';
import en from '@/shared/i18n/messages/en.json';
import {
  SESSION_STORAGE_KEY,
  useLanguageStore,
  useSessionStore,
} from '@/store';
import { Locale } from '@lumen/utils';

class WordService extends CoreService {
  save() {
    return this._post('/api/admin/words');
  }
}
const wordService = new WordService();

function WordsPage() {
  const { mutate } = useMutation({ mutationFn: () => wordService.save() });
  return (
    <>
      <h1 tabIndex={-1}>Words</h1>
      <input aria-label="Word" />
      <button onClick={() => mutate()}>Save</button>
    </>
  );
}

const wordsRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: '/words',
  staticData: { permission: Permission.VOCABULARY_READ },
  component: WordsPage,
});
const routeTree = rootRoute.addChildren([
  loginRoute,
  staffRoute.addChildren([homeRoute, wordsRoute]),
]);

const createToken = (accountId: string, name = 'token') =>
  `${name}.${btoa(JSON.stringify({ sub: accountId }))}.x`;

const signedInAs = (accountId: string, name?: string) => ({
  accessToken: createToken(accountId, name),
  refreshToken: `refresh-${accountId}`,
});

describe('admin app', () => {
  let permissions: Permission[];
  let refusedRefresh: boolean;
  let validAccess: string;
  let requests: string[];
  let stopWatching: () => void;

  const adapter = async (config: InternalAxiosRequestConfig) => {
    const url = (config.url ?? '').replace('http://localhost:3000', '');
    requests.push(url);
    const answer = (status: number, data: unknown) => {
      const response = { config, status, data, statusText: '', headers: {} };
      if (status < 400) return response;
      throw new AxiosError('failed', undefined, config, null, response);
    };

    if (url.endsWith('/send')) return answer(201, {});
    if (url.endsWith('/logout')) return answer(201, {});
    if (url.endsWith('/login')) return answer(201, { data: signedInAs('a') });
    if (url.endsWith('/refresh')) {
      return refusedRefresh
        ? answer(401, { code: 'AUTH_INVALID_CREDENTIALS' })
        : answer(201, { data: signedInAs('a', validAccess) });
    }
    if (!String(config.headers.Authorization).includes(validAccess)) {
      return answer(401, { code: 'UNAUTHORIZED' });
    }
    if (url.endsWith('/me/access')) {
      return answer(200, { data: { isAdmin: false, roles: [], permissions } });
    }
    return permissions.length ? answer(201, {}) : answer(403, { code: 'X' });
  };

  const open = async (path: string) => {
    const history = createMemoryHistory({ initialEntries: [path] });
    const router = createRouter({ routeTree, history });
    const queryClient = createQueryClient();
    stopWatching = watchSession(router, queryClient);
    render(
      <Providers queryClient={queryClient}>
        <RouterProvider<typeof router> router={router} />
      </Providers>,
    );
    await waitFor(() => expect(router.state.status).toBe('idle'));
    return router;
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    axios.defaults.adapter = adapter;
    for (const service of [authService, wordService]) {
      Reflect.get(service, 'axiosInstance').defaults.adapter = adapter;
    }
    localStorage.clear();
    useLanguageStore.setState({ locale: Locale.EN });
    useSessionStore.getState().signOut();
    permissions = [Permission.VOCABULARY_READ];
    refusedRefresh = false;
    validAccess = 'token';
    requests = [];
  });

  afterEach(() => {
    stopWatching();
    cleanup();
  });

  it('should return to the address that was opened when a guest signs in', async () => {
    const router = await open('/words?page=2');
    expect(router.state.location.pathname).toBe('/login');

    fireEvent.change(await screen.findByLabelText(en.Auth.login.email), {
      target: { value: 'staff@example.com' },
    });
    fireEvent.click(screen.getByText(en.Auth.login.sendCode));
    fireEvent.change(await screen.findByLabelText(en.Auth.login.otp), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByText(en.Auth.login.verify));

    expect(await screen.findByText('Words')).toBeInTheDocument();
    expect(router.state.location.href).toBe('/words?page=2');
    expect(JSON.parse(localStorage[SESSION_STORAGE_KEY]).state).toEqual(
      signedInAs('a'),
    );
  });

  it('should open the home page when a signed-in person has an outside return address', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));

    const router = await open('/login?redirect=//evil.example');

    expect(router.state.location.href).toBe('/vocabulary');
  });

  it('should only offer signing out when a learner signs in', async () => {
    permissions = [];
    useSessionStore.getState().signIn(signedInAs('a'));

    await open('/words');

    expect(await screen.findByText(en.Shell.noAdminAccess)).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(requests).toEqual(['/api/iam/me/access']);
  });

  it('should name the missing permission and load nothing when a screen is not allowed', async () => {
    permissions = [Permission.USER_READ];
    useSessionStore.getState().signIn(signedInAs('a'));

    await open('/words');

    expect(
      await screen.findByRole('heading', { name: en.NoAccess.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(/“View vocabulary”/)).toBeInTheDocument();
    expect(screen.queryByText('Words')).toBeNull();
    expect(requests).toEqual(['/api/iam/me/access']);
  });

  it('should keep the typed text and explain when the role is removed while working', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));
    const router = await open('/words');
    const input = await screen.findByLabelText('Word');
    fireEvent.change(input, { target: { value: 'typed' } });

    permissions = [];
    fireEvent.click(screen.getByText('Save'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /“View vocabulary”/,
    );
    expect(screen.getByLabelText('Word')).toBe(input);
    expect(input).toHaveValue('typed');

    await act(() => router.navigate({ to: '/' }));
    expect(await screen.findByText(en.Shell.noAdminAccess)).toBeInTheDocument();
  });

  it('should refresh once when the access token expired', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));
    validAccess = 'renewed';

    await open('/words');

    expect(await screen.findByText('Words')).toBeInTheDocument();
    expect(requests.filter((url) => url.endsWith('/refresh'))).toHaveLength(1);
  });

  it('should ask to sign in again and keep the address when the session expired', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));
    validAccess = 'renewed';
    refusedRefresh = true;

    const router = await open('/words');

    expect(
      await screen.findByText(en.Error.sessionExpired),
    ).toBeInTheDocument();
    expect(screen.queryByText(en.Error.wrongSignInCode)).toBeNull();
    expect(router.state.location.search).toEqual({ redirect: '/words' });
  });

  it('should leave the learner session alone when signing out', async () => {
    localStorage.setItem('auth-storage', 'learner');
    useSessionStore.getState().signIn(signedInAs('a'));
    const router = await open('/words');

    fireEvent.click(await screen.findByText(en.Nav.signOut));

    await screen.findByLabelText(en.Auth.login.email);
    expect(router.state.location.href).toBe('/login');
    expect(requests).toContain('/api/iam/logout');
    expect(localStorage.getItem('auth-storage')).toBe('learner');
  });

  it('should drop the typed text and send nothing when another account signed in elsewhere', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));
    await open('/words');
    const input = await screen.findByLabelText('Word');
    fireEvent.change(input, { target: { value: 'typed' } });

    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ state: signedInAs('b'), version: 0 }),
    );
    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => expect(screen.getByLabelText('Word')).not.toBe(input));
    expect(screen.getByLabelText('Word')).toHaveValue('');
    expect(requests).not.toContain('/api/admin/words');
  });

  it('should open the sign-in page when another tab signed out', async () => {
    useSessionStore.getState().signIn(signedInAs('a'));
    await open('/words');
    await screen.findByText('Words');

    localStorage.removeItem(SESSION_STORAGE_KEY);
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: SESSION_STORAGE_KEY }),
      );
    });

    expect(
      await screen.findByLabelText(en.Auth.login.email),
    ).toBeInTheDocument();
  });
});
