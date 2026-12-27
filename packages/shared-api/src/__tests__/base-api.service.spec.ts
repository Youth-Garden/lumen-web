import { type AxiosAdapter } from 'axios';
import { describe, expect, it } from 'vitest';
import { BaseApiService } from '../base-api.service';
import type { MapperRegistry, RequestConfig } from '../types';

class TestService extends BaseApiService {
  constructor(adapter: AxiosAdapter, mappers: MapperRegistry) {
    super({ baseURL: 'http://localhost', mappers });
    this.axiosInstance.defaults.adapter = adapter;
  }

  load(config?: RequestConfig) {
    return this._get('/api/items', undefined, config);
  }
}

const respond =
  (body: unknown): AxiosAdapter =>
  async (config) => ({
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
    data: body,
  });

const queuePayload = {
  items: [{ id: 'word-1', memory: { level: 2 } }],
  summary: { dueCount: 1 },
};

const body = {
  code: 'OK',
  message: 'Success',
  data: queuePayload,
};

describe('BaseApiService mapper scope', () => {
  it('should map each item of an items payload by default', async () => {
    const mapper = (item: { id: string }) => ({ id: item.id, mapped: true });
    const service = new TestService(respond(body), {
      'GET:/api/items': mapper,
    });

    const response = await service.load();

    expect(response.data).toEqual({
      items: [{ id: 'word-1', mapped: true }],
      summary: { dueCount: 1 },
    });
  });

  it('should map the whole payload when mapperScope is payload', async () => {
    const mapper = (payload: typeof queuePayload) => ({
      items: payload.items.map((item) => ({
        ...item,
        mapped: true,
      })),
      summary: { dueCount: payload.summary.dueCount * 2 },
    });
    const service = new TestService(respond(body), {
      'GET:/api/items': mapper,
    });

    const response = await service.load({ mapperScope: 'payload' });

    expect(response.data).toEqual({
      items: [{ id: 'word-1', memory: { level: 2 }, mapped: true }],
      summary: { dueCount: 2 },
    });
  });
});
