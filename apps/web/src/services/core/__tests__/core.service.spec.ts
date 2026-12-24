import { TimeZoneMode, type UserInfo } from '@/services/auth';
import {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const createUser = (id: string): UserInfo => ({
  id,
  email: `${id}@example.com`,
  fullName: id,
  avatarUrl: null,
  phone: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  timeZone: 'Asia/Ho_Chi_Minh',
  timeZoneMode: TimeZoneMode.AUTO,
});

class FakeServer {
  validAccess = 'access-1';
  validRefresh = 'refresh-1';
  refreshStatus = 0;
  refreshCalls = 0;
  sentTokens: string[] = [];
  revokedTokens: string[] = [];

  adapter: AxiosAdapter = async (config) => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    if (config.url?.endsWith('/refresh')) return this.refresh(config);
    if (config.url?.endsWith('/logout')) {
      this.revokedTokens.push(JSON.parse(config.data).refreshToken);
      return this.answer(config, 201, {});
    }

    const token = String(config.headers.Authorization ?? '').replace(
      'Bearer ',
      '',
    );
    this.sentTokens.push(token);
    return token === this.validAccess
      ? this.answer(config, 200, { data: { ok: true } })
      : this.answer(config, 401, { code: 'UNAUTHORIZED', message: 'expired' });
  };

  private refresh(config: InternalAxiosRequestConfig) {
    this.refreshCalls += 1;
    const { refreshToken } = JSON.parse(config.data);
    if (this.refreshStatus) return this.answer(config, this.refreshStatus, {});
    if (refreshToken !== this.validRefresh) return this.answer(config, 401, {});

    this.validAccess = `access-${this.refreshCalls + 1}`;
    this.validRefresh = `refresh-${this.refreshCalls + 1}`;
    return this.answer(config, 201, {
      data: {
        user: createUser('a'),
        accessToken: this.validAccess,
        refreshToken: this.validRefresh,
      },
    });
  }

  private answer(
    config: InternalAxiosRequestConfig,
    status: number,
    data: unknown,
  ) {
    const response = { config, status, data, statusText: '', headers: {} };
    if (status >= 400) {
      throw new AxiosError('failed', undefined, config, null, response);
    }
    return response;
  }
}

async function openTab(server: FakeServer) {
  vi.resetModules();
  const { default: axios } = await import('axios');
  axios.defaults.adapter = server.adapter;
  const { useAuthStore, syncAuthFromStorage } =
    await import('@/store/auth.store');
  const { CoreService } = await import('../core.service');

  class TestService extends CoreService {
    constructor() {
      super();
      this.axiosInstance.defaults.adapter = server.adapter;
    }

    load() {
      return this._get('/api/words');
    }

    signOut() {
      return this.endSession();
    }
  }

  return {
    load: () => new TestService().load(),
    signOut: () => new TestService().signOut(),
    state: () => useAuthStore.getState(),
    syncAuthFromStorage,
  };
}

function installLocks() {
  let tail: Promise<unknown> = Promise.resolve();
  const request = (
    _name: string,
    _options: LockOptions,
    task: () => Promise<unknown>,
  ) => {
    const run = tail.then(task);
    tail = run.catch(() => undefined);
    return run;
  };
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: { request },
  });
}

describe('session refresh across tabs', () => {
  let server: FakeServer;

  beforeEach(async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.clear();
    installLocks();
    server = new FakeServer();
    const tab = await openTab(server);
    tab.state().setAuth(createUser('a'), 'access-1', 'refresh-1');
  });

  it('should refresh once when many requests of one tab meet an expired token', async () => {
    const tab = await openTab(server);
    server.validAccess = 'expired';

    await Promise.all([tab.load(), tab.load(), tab.load()]);

    expect(server.refreshCalls).toBe(1);
  });

  it('should refresh once when two tabs meet an expired token together', async () => {
    const first = await openTab(server);
    const second = await openTab(server);
    server.validAccess = 'expired';

    await Promise.all([first.load(), second.load()]);

    expect(server.refreshCalls).toBe(1);
    expect(first.state().isAuthenticated).toBe(true);
    expect(second.state().accessToken).toBe('access-2');
  });

  it('should use the new token when another tab refreshed earlier', async () => {
    const first = await openTab(server);
    const second = await openTab(server);
    server.validAccess = 'expired';

    await first.load();
    await second.load();
    await first.load();

    expect(server.refreshCalls).toBe(1);
    expect(server.sentTokens).toEqual([
      'access-1',
      'access-2',
      'access-2',
      'access-2',
    ]);
  });

  it('should not reuse the old session when another tab signed out', async () => {
    const first = await openTab(server);
    const second = await openTab(server);

    first.state().clearAuth();
    await expect(second.load()).rejects.toThrow();

    expect(server.sentTokens).toEqual(['']);
    expect(server.refreshCalls).toBe(0);
    expect(second.state().isAuthenticated).toBe(false);
    expect((await openTab(server)).state().isAuthenticated).toBe(false);
  });

  it('should ask for sign-in when a sign-out in another tab is noticed', async () => {
    const first = await openTab(server);
    const second = await openTab(server);

    first.state().clearAuth();
    second.syncAuthFromStorage();

    expect(second.state().isSessionExpired).toBe(true);
  });

  it('should send nothing when another account signed in elsewhere', async () => {
    const first = await openTab(server);
    const second = await openTab(server);

    first.state().clearAuth();
    first.state().setAuth(createUser('b'), 'access-b', 'refresh-b');
    await expect(second.load()).rejects.toThrow('account changed');
    await expect(second.load()).rejects.toThrow('account changed');

    expect(server.sentTokens).toEqual([]);
    expect(second.state().isAccountSwitched).toBe(true);
    expect((await openTab(server)).state().user?.id).toBe('b');
  });

  it('should end the newest session when another tab is refreshing or has refreshed', async () => {
    const first = await openTab(server);
    const second = await openTab(server);
    server.validAccess = 'expired';

    const request = first.load();
    await vi.waitFor(() => expect(server.refreshCalls).toBe(1));
    await second.signOut();
    await request.catch(() => undefined);
    first.syncAuthFromStorage();

    expect(server.revokedTokens).toEqual([server.validRefresh]);
    expect(first.state().isAuthenticated).toBe(false);
    expect(second.state().refreshToken).toBeNull();
    expect((await openTab(server)).state().isAuthenticated).toBe(false);
  });

  it('should end every tab at sign-in without a loop when the refresh token is invalid', async () => {
    const first = await openTab(server);
    const second = await openTab(server);
    server.validAccess = 'expired';
    server.validRefresh = 'revoked';

    const results = await Promise.allSettled([
      first.load(),
      first.load(),
      second.load(),
    ]);

    expect(results.every(({ status }) => status === 'rejected')).toBe(true);
    expect(server.refreshCalls).toBe(1);
    expect(first.state().isSessionExpired).toBe(true);
    expect(second.state().isSessionExpired).toBe(true);
  });

  it('should stay signed in when the refresh fails for another reason', async () => {
    const tab = await openTab(server);
    server.validAccess = 'expired';
    server.refreshStatus = 503;
    await expect(tab.load()).rejects.toThrow();
    expect(tab.state().isAuthenticated).toBe(true);

    server.refreshStatus = 0;
    await tab.load();
    expect(tab.state().isAuthenticated).toBe(true);
  });
});
