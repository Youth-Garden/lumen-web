import type { InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthService } from '../auth.service';
import { registry } from '../auth.registry';

const adapter = vi.fn();

class TestAuthService extends AuthService {
  constructor() {
    super(registry);
    this.axiosInstance.defaults.adapter = adapter;
  }
}

describe('AuthService.updateProfile', () => {
  beforeEach(() => {
    adapter.mockReset();
    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: JSON.stringify({
        code: 'SUCCESS',
        message: 'Success',
        data: {
          id: 'user-1',
          email: 'lan@example.com',
          role: 'USER',
          fullName: 'Lan',
          avatarUrl: null,
          phone: '+84901234567',
          createdAt: '2026-12-24T00:00:00.000Z',
          internalFlag: true,
        },
      }),
    }));
  });

  it('should send PUT to the profile endpoint and map the saved user', async () => {
    const response = await new TestAuthService().updateProfile({
      fullName: 'Lan',
      avatarUrl: null,
    });

    const request = adapter.mock.calls[0][0];
    expect(request.method).toBe('put');
    expect(request.url).toBe('/api/iam/profile');
    expect(JSON.parse(request.data)).toEqual({
      fullName: 'Lan',
      avatarUrl: null,
    });
    expect(response.data).toEqual({
      id: 'user-1',
      email: 'lan@example.com',
      role: 'USER',
      fullName: 'Lan',
      avatarUrl: null,
      phone: '+84901234567',
      createdAt: '2026-12-24T00:00:00.000Z',
    });
  });
});
