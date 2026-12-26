import { describe, expect, it } from 'vitest';
import { MemoryStage, type WordMemory } from '@/services/vocabulary';
import { applyWordMemoryToFolderCache } from '../review-cache.utils';

const memory: WordMemory = {
  stage: MemoryStage.REVIEW,
  level: 5,
  isDue: false,
  dueAt: null,
  lastReviewedAt: null,
  intervalDays: 7,
  recallPercent: 100,
};

const createPage = () => ({
  items: [
    { id: 'card-1', flashcardId: 'card-1', term: 'a', level: 1, definitions: [] },
    { id: 'card-2', flashcardId: 'card-2', term: 'b', level: 1, definitions: [] },
  ],
});

describe('applyWordMemoryToFolderCache', () => {
  it('should update only the reviewed card in a page', () => {
    expect(
      applyWordMemoryToFolderCache(createPage(), 'card-1', memory),
    ).toMatchObject({
      items: [{ level: 5, memory }, { level: 1 }],
    });
  });

  it('should update a nested page payload', () => {
    const data = { data: createPage() };
    expect(applyWordMemoryToFolderCache(data, 'card-1', memory)).toMatchObject({
      data: { items: [{ level: 5, memory }, { level: 1 }] },
    });
  });

  it('should leave unrelated data untouched', () => {
    const data = { code: 'SUCCESS', data: [{ id: 'f1' }] };
    expect(applyWordMemoryToFolderCache(data, 'card-1', memory)).toBe(data);
    expect(applyWordMemoryToFolderCache(undefined, 'card-1', memory)).toBe(
      undefined,
    );
  });
});
