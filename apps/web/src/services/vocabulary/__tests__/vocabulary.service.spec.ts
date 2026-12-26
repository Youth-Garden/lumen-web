import type { InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { registry } from '../vocabulary.registry';
import { VocabularyService } from '../vocabulary.service';

const adapter = vi.fn();

class TestVocabularyService extends VocabularyService {
  constructor() {
    super(registry);
    this.axiosInstance.defaults.adapter = adapter;
  }
}

describe('VocabularyService.createFolder', () => {
  beforeEach(() => {
    adapter.mockReset();
    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => ({
      status: 201,
      statusText: 'Created',
      headers: {},
      config,
      data: { code: 'SUCCESS', message: '', data: { id: 'folder-1' } },
    }));
  });

  it.each([
    ['', null],
    ['   ', null],
    [undefined, null],
    [' Travel words ', 'Travel words'],
  ])(
    'should send description %j as %j when creating a folder',
    async (description, expected) => {
      await new TestVocabularyService().createFolder({
        name: 'Travel',
        description,
      });

      expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
        name: 'Travel',
        description: expected,
      });
    },
  );
});
