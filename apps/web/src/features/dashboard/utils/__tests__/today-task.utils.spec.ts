import { describe, expect, it } from 'vitest';

import type { Folder } from '@/services/vocabulary';

import { resolveTodayTask } from '../today-task.utils';

const folder = (learnedCount: number): Folder => ({
  id: 'f1',
  name: { en: 'Common words' },
  isSystem: true,
  wordCount: 20,
  learnedCount,
  dueCount: 0,
});

describe('resolveTodayTask', () => {
  it.each([
    ['review', { dueCount: 3, learnedCount: 20, folder: folder(20) }],
    ['start', { dueCount: 0, learnedCount: 0, folder: folder(0) }],
    ['learn', { dueCount: 0, learnedCount: 5, folder: folder(5) }],
    ['done', { dueCount: 0, learnedCount: 20, folder: folder(20) }],
    // Folders that failed to load are no proof that everything is learned.
    ['learn', { dueCount: 0, learnedCount: 20, folder: null }],
  ])('offers "%s"', (kind, input) => {
    expect(resolveTodayTask(input)).toBe(kind);
  });
});
