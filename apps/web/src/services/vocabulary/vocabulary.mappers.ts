import { toI18nString } from '@lumen/shared-api';
import {
  DefinitionPronunciation,
  VocabularyWord,
  Folder,
  FolderTopic,
  VocabularyOverview,
  MemoryStage,
  MemoryStageLevel,
  NextIntervals,
  WordMemory,
  WordRelation,
  WordRelationType,
} from './vocabulary.types';

const MEMORY_STAGES = new Set<string>(Object.values(MemoryStage));

export const wordMemoryMapper = (raw: unknown): WordMemory => {
  if (typeof raw !== 'object' || raw === null) {
    return {
      stage: MemoryStage.NEW,
      level: 0,
      isDue: false,
      dueAt: null,
      lastReviewedAt: null,
      intervalDays: null,
      recallPercent: null,
    };
  }
  const record = raw as Record<string, unknown>;
  const stage =
    typeof record.stage === 'string' && MEMORY_STAGES.has(record.stage)
      ? (record.stage as MemoryStage)
      : MemoryStage.NEW;
  return {
    stage,
    level: typeof record.level === 'number' ? record.level : 0,
    isDue: Boolean(record.isDue),
    dueAt: typeof record.dueAt === 'string' ? record.dueAt : null,
    lastReviewedAt:
      typeof record.lastReviewedAt === 'string' ? record.lastReviewedAt : null,
    intervalDays:
      typeof record.intervalDays === 'number' ? record.intervalDays : null,
    recallPercent:
      typeof record.recallPercent === 'number' ? record.recallPercent : null,
  };
};

export const nextIntervalsMapper = (raw: unknown): NextIntervals | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  if (
    typeof record.again !== 'number' ||
    typeof record.hard !== 'number' ||
    typeof record.good !== 'number' ||
    typeof record.easy !== 'number'
  ) {
    return null;
  }
  return {
    again: record.again,
    hard: record.hard,
    good: record.good,
    easy: record.easy,
  };
};

const toNullableString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

export const definitionPronunciationMapper = (
  raw: unknown,
): DefinitionPronunciation | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  return {
    phoneticUs: toNullableString(record.phoneticUs),
    phoneticUk: toNullableString(record.phoneticUk),
    audioUsUrl: toNullableString(record.audioUsUrl),
    audioUkUrl: toNullableString(record.audioUkUrl),
  };
};

export const hasDefinitionPronunciation = (
  word: Pick<VocabularyWord, 'definitions'> | null | undefined,
): boolean =>
  Boolean(word?.definitions?.some((def) => def.pronunciation !== null));

const RELATION_TYPES = new Set<string>(Object.values(WordRelationType));

export const wordRelationMapper = (raw: unknown): WordRelation | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const d = raw as Record<string, unknown>;
  if (typeof d.id !== 'string' || !d.id) return null;
  if (typeof d.targetTerm !== 'string' || !d.targetTerm.trim()) return null;
  if (typeof d.relationType !== 'string' || !RELATION_TYPES.has(d.relationType))
    return null;

  return {
    id: d.id,
    sourceWordId: String(d.sourceWordId || ''),
    definitionId: typeof d.definitionId === 'string' ? d.definitionId : null,
    targetWordId: typeof d.targetWordId === 'string' ? d.targetWordId : null,
    targetTerm: d.targetTerm.trim(),
    relationType: d.relationType as WordRelationType,
    displayOrder: typeof d.displayOrder === 'number' ? d.displayOrder : 0,
  };
};

export const wordRelationListMapper = (raw: unknown): WordRelation[] => {
  return Array.isArray(raw)
    ? raw.map(wordRelationMapper).filter((r): r is WordRelation => r !== null)
    : [];
};

export const wordMapper = (raw: any): VocabularyWord => {
  if (!raw || typeof raw !== 'object') {
    return {
      id: '',
      term: '',
      topic: {},
      topicImageUrl: null,
      phonetic: null,
      phoneticUs: null,
      phoneticUk: null,
      audioUrl: null,
      audioUsUrl: null,
      audioUkUrl: null,
      cefrLevel: null,
      imageUrl: null,
      level: 0,
      learningStep: 0,
      isWilted: false,
      memory: wordMemoryMapper(null),
      nextIntervals: null,
      flashcardId: undefined,
      wordId: undefined,
      definitions: [],
      relations: [],
    };
  }

  const memory = raw.memory ? wordMemoryMapper(raw.memory) : undefined;
  const level = memory ? memory.level : raw.level || 0;
  const isWilted = memory ? memory.isDue : Boolean(raw.isWilted);

  return {
    id: raw.id || '',
    term: raw.term || '',
    topic: toI18nString(raw.topic),
    topicImageUrl: raw.topicImageUrl,
    phonetic: raw.phonetic,
    phoneticUs: raw.phoneticUs,
    phoneticUk: raw.phoneticUk,
    audioUrl: raw.audioUrl,
    audioUsUrl: raw.audioUsUrl,
    audioUkUrl: raw.audioUkUrl,
    cefrLevel: raw.cefrLevel,
    cefrLevelEstimated: Boolean(raw.cefrLevelEstimated),
    imageUrl: raw.imageUrl,
    level,
    learningStep: raw.learningStep || 0,
    isWilted,
    memory,
    nextIntervals: nextIntervalsMapper(raw.nextIntervals),
    flashcardId: raw.flashcardId,
    wordId: raw.wordId,
    definitions: Array.isArray(raw.definitions)
      ? raw.definitions
          .filter((def: any) => Boolean(def && typeof def === 'object'))
          .map((def: any) => ({
            id: def.id || '',
            partOfSpeech: def.partOfSpeech || '',
            definition: toI18nString(def.definition),
            pronunciation: definitionPronunciationMapper(def.pronunciation),
            examples: Array.isArray(def.examples)
              ? def.examples
                  .filter((ex: any) => Boolean(ex && typeof ex === 'object'))
                  .map((ex: any) => ({
                    id: ex.id || '',
                    sentence: toI18nString(ex.sentence),
                  }))
              : [],
            relations: wordRelationListMapper(def.relations),
          }))
      : [],
    relations: wordRelationListMapper(raw.relations),
  };
};

export const folderWordMapper = (raw: any): VocabularyWord => ({
  ...wordMapper(raw),
  flashcardId: raw.id,
});

export const folderMapper = (folder: any): Folder => ({
  id: folder?.id || '',
  name: toI18nString(folder?.name),
  description: folder?.description ? toI18nString(folder.description) : null,
  category: folder?.category ? toI18nString(folder.category) : null,
  imageUrl: folder?.imageUrl ?? null,
  isSystem: Boolean(folder?.isSystem),
  wordCount: folder?.wordCount ?? folder?.flashcardCount ?? 0,
  learnedCount: folder?.learnedCount || 0,
  dueCount: folder?.dueCount || 0,
});

export const folderListMapper = (raw: any): Folder[] => {
  if (Array.isArray(raw)) return raw.map(folderMapper);
  if (raw && typeof raw === 'object') return [folderMapper(raw)];
  return [];
};

export const folderTopicMapper = (raw: any): FolderTopic => {
  const parsedName = toI18nString(raw?.name || raw?.topic);
  const img = raw?.imageUrl || raw?.topicImageUrl || null;
  return {
    id: raw?.id || '',
    folderId: raw?.folderId,
    folderName: raw?.folderName ? toI18nString(raw.folderName) : undefined,
    name: parsedName,
    topic: parsedName,
    imageUrl: img,
    topicImageUrl: img,
    orderIndex: Number(raw?.orderIndex ?? 0),
    count: raw?.count || 0,
    learnedCount: raw?.learnedCount || 0,
    dueCount: raw?.dueCount || 0,
  };
};

export const folderTopicListMapper = (raw: any): FolderTopic[] => {
  if (!Array.isArray(raw)) return [];
  return raw.map(folderTopicMapper);
};

export const vocabularyOverviewMapper = (raw: any): VocabularyOverview => {
  const memoryLevels: MemoryStageLevel[] = Array.isArray(raw.memoryLevels)
    ? raw.memoryLevels.map((item: any) => ({
        level: item.level || 0,
        count: item.count || 0,
      }))
    : [
        { level: 1, count: 0 },
        { level: 2, count: 0 },
        { level: 3, count: 0 },
        { level: 4, count: 0 },
        { level: 5, count: 0 },
      ];

  const frequentlyMissedWords: VocabularyWord[] = Array.isArray(
    raw.frequentlyMissedWords,
  )
    ? raw.frequentlyMissedWords.map((item: any): VocabularyWord => ({
        id: item.flashcardId || item.id || '',
        flashcardId: item.flashcardId,
        wordId: item.wordId || '',
        term: item.term || '',
        phonetic: item.phonetic,
        audioUrl: item.audioUrl,
        audioUsUrl: item.audioUsUrl,
        imageUrl: item.imageUrl,
        isWilted: Boolean(item.isWilted ?? item.memory?.isDue),
        errorRate: typeof item.errorRate === 'number' ? item.errorRate : 0,
        definitions: [
          {
            id: `${item.wordId || item.flashcardId || 'def'}-0`,
            partOfSpeech: item.partOfSpeech || '',
            definition: toI18nString(item.definition),
            pronunciation: null,
            examples: [],
          },
        ],
      }))
    : [];

  return {
    totalLearnedWords: raw.totalLearnedWords || 0,
    dueCount: raw.dueCount || 0,
    memoryLevels,
    frequentlyMissedWords,
  };
};
