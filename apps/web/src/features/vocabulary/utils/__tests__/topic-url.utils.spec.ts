import { describe, expect, it } from 'vitest';

import { buildTopicDetailUrl, decodeTopicParam } from '../topic-url.utils';

describe('topic-url.utils', () => {
  it.each([
    '50% off',
    'C# & C++',
    'What? Why?',
    'A/B Testing',
    'Tiếng Việt 100%',
  ])('should round-trip topic name %s safely', (topicName) => {
    const url = buildTopicDetailUrl('folder-1', topicName);
    const segment = url.split('/topics/')[1] ?? '';

    expect(decodeTopicParam(segment)).toEqual({
      topicName,
      isMalformed: false,
    });
  });

  it('should not throw on broken percent escapes like %E0%A4%A', () => {
    expect(decodeTopicParam('%E0%A4%A')).toEqual({
      topicName: '%E0%A4%A',
      isMalformed: true,
    });
  });

  it('should not throw when Next.js already decoded %25 into a raw %', () => {
    expect(decodeTopicParam('50% off')).toEqual({
      topicName: '50% off',
      isMalformed: true,
    });
  });
});
