import type { WordMemory } from '@/services/vocabulary';
import type { VocabularyWord } from '@/services/vocabulary';

export const applyWordMemoryToFolderCache = (
  data: unknown,
  wordId: string,
  memory: WordMemory,
): unknown => {
  if (!data || typeof data !== 'object') return data;
  const page = data as {
    items?: VocabularyWord[];
    data?: { items?: VocabularyWord[] };
  };

  const updateItems = (items: VocabularyWord[]) =>
    items.map((word) => {
      const targetId = word.wordId || word.id;
      if (targetId !== wordId) return word;
      return {
        ...word,
        memory,
        level: memory.level,
        isWilted: memory.isDue,
      };
    });

  if (Array.isArray(page.items)) {
    return { ...page, items: updateItems(page.items) };
  }
  if (Array.isArray(page.data?.items)) {
    return {
      ...page,
      data: { ...page.data, items: updateItems(page.data.items) },
    };
  }
  return data;
};
