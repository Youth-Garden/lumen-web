import { describe, expect, it } from 'vitest';
import { studyQueueMapper, studyWordMapper } from '../study.mappers';
import { MemoryStage } from '@/services/vocabulary';

const rawWord = {
  wordId: 'word-1',
  flashcardId: 'card-1',
  folderId: 'folder-1',
  folderName: { en: 'Folder' },
  topic: null,
  term: 'hello',
  definitions: [],
  memory: {
    stage: MemoryStage.NEW,
    level: 0,
    isDue: false,
    dueAt: null,
    lastReviewedAt: null,
    intervalDays: null,
    recallPercent: null,
  },
};

describe('study mappers', () => {
  it('should map a study word and preserve its identity', () => {
    expect(studyWordMapper(rawWord)).toMatchObject({
      wordId: 'word-1',
      flashcardId: 'card-1',
      term: 'hello',
      memory: { stage: MemoryStage.NEW },
    });
  });

  it('should map a queue response with a summary', () => {
    const response = studyQueueMapper({
      items: [rawWord],
      summary: { dueCount: 1, newCount: 2, newToday: 1 },
    });

    expect(response.items).toHaveLength(1);
    expect(response.summary).toMatchObject({
      dueCount: 1,
      newCount: 2,
      newToday: 1,
    });
  });
});
