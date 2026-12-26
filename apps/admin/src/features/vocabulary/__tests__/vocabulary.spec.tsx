import { describe, expect, it } from 'vitest';

import {
  CefrLevel,
  TranslationStatus,
  type AdminWordDetail,
} from '@/services/vocabulary';

import {
  draftToWordPayload,
  hasFirstDefinitionPronunciationError,
  willTriggerSeedContentExclusion,
  wordDetailToDraft,
} from '../utils/word-editor.utils';

const sampleDetail: AdminWordDetail = {
  id: 'word-1',
  term: 'object',
  phoneticUs: '/ˈɑːbdʒɪkt/',
  phoneticUk: '/ˈɒbdʒɪkt/',
  cefrLevel: CefrLevel.B1,
  isCefrEstimated: true,
  imageUrl: '/media/object.webp',
  audioUsUrl: '/media/object-us.mp3',
  audioUkUrl: null,
  sources: { cefrLevel: { estimated: true } },
  version: 3,
  folders: [],
  definitions: [
    {
      id: 'def-1',
      partOfSpeech: 'noun',
      definition: { en: 'a material thing', vi: 'đồ vật' },
      pronunciation: null,
      source: 'wordnet',
      sourceRef: 'wn-1',
      translationSource: 'ai',
      translationStatus: TranslationStatus.AI_UNREVIEWED,
      reviewReason: null,
      synonyms: ['item'],
      antonyms: [],
      examples: [
        {
          id: 'ex-1',
          sentence: { en: 'Hold the object.', vi: 'Cầm đồ vật.' },
          source: 'tatoeba',
          sourceRef: 'tat-1',
          attribution: 'author',
          translationStatus: TranslationStatus.AI_UNREVIEWED,
          reviewReason: null,
        },
      ],
    },
    {
      id: 'def-2',
      partOfSpeech: 'verb',
      definition: { en: 'to oppose', vi: 'phản đối' },
      pronunciation: {
        phoneticUs: '/əbˈdʒɛkt/',
        phoneticUk: null,
        audioUsUrl: '/media/object-v-us.mp3',
        audioUkUrl: null,
      },
      source: null,
      sourceRef: null,
      translationSource: null,
      translationStatus: TranslationStatus.HUMAN_REVIEWED,
      reviewReason: null,
      synonyms: [],
      antonyms: ['agree'],
      examples: [],
    },
  ],
};

describe('ADM-FE-04 word editor utils', () => {
  it('should detect when moving a definition with own pronunciation to first place (AC-358)', () => {
    const draft = wordDetailToDraft(sampleDetail);
    expect(hasFirstDefinitionPronunciationError(draft.definitions)).toBe(false);

    const swapped = [draft.definitions[1], draft.definitions[0]];
    expect(hasFirstDefinitionPronunciationError(swapped)).toBe(true);
  });

  it('should warn about seed exclusion only when sourced English changes or is deleted (AC-359)', () => {
    const draft = wordDetailToDraft(sampleDetail);
    expect(
      willTriggerSeedContentExclusion(sampleDetail, draft.definitions),
    ).toBe(false);

    // Changing only Vietnamese does NOT trigger exclusion
    draft.definitions[0].vi = 'vật thể';
    draft.definitions[0].examples[0].vi = 'Giữ lấy vật thể.';
    expect(
      willTriggerSeedContentExclusion(sampleDetail, draft.definitions),
    ).toBe(false);

    // Changing sourced English DOES trigger exclusion
    draft.definitions[0].en = 'a physical thing';
    expect(
      willTriggerSeedContentExclusion(sampleDetail, draft.definitions),
    ).toBe(true);

    // Restoring English clears the warning
    draft.definitions[0].en = 'a material thing';
    expect(
      willTriggerSeedContentExclusion(sampleDetail, draft.definitions),
    ).toBe(false);

    // Deleting a sourced example DOES trigger exclusion
    draft.definitions[0].examples = [];
    expect(
      willTriggerSeedContentExclusion(sampleDetail, draft.definitions),
    ).toBe(true);
  });

  it('should preserve definition and example ids and map pronunciation cleanly (AC-277, AC-358)', () => {
    const draft = wordDetailToDraft(sampleDetail);
    draft.confirmCefrLevel = true;
    const payload = draftToWordPayload(draft, sampleDetail.version);

    expect(payload.version).toBe(3);
    expect(payload.confirmCefrLevel).toBe(true);
    expect(payload.definitions[0].id).toBe('def-1');
    expect(payload.definitions[0].pronunciation).toBeNull();
    expect(payload.definitions[0].examples[0].id).toBe('ex-1');
    expect(payload.definitions[1].pronunciation).toEqual({
      phoneticUs: '/əbˈdʒɛkt/',
      phoneticUk: null,
      audioUsUrl: '/media/object-v-us.mp3',
      audioUkUrl: null,
    });
  });
});
