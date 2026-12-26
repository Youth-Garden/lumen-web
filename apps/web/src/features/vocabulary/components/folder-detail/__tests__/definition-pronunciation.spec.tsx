import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { VocabularyWord } from '@/services/vocabulary';

import { WordDefinitionItem } from '../word-definition-item';
import { WordPronunciationButtons } from '../word-pronunciation-buttons';

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) =>
    key === 'audioLoadFailed' ? 'Audio could not load' : key,
}));

vi.mock('@/shared/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/hooks')>();
  return {
    ...actual,
    useLocale: () => 'en',
  };
});

class FakeAudio {
  static last: FakeAudio;
  src = '';
  preload = '';
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  rejectPlay: (error: Error) => void = () => {};
  pause = vi.fn();

  constructor() {
    FakeAudio.last = this;
  }

  play() {
    return new Promise<void>((_resolve, reject) => {
      this.rejectPlay = reject;
    });
  }
}

const heteronymWord: VocabularyWord = {
  id: 'word-object',
  term: 'object',
  phoneticUs: '/ˈɑːbdʒɪkt/',
  phoneticUk: '/ˈɒbdʒɪkt/',
  audioUsUrl: '/audio/object-noun-us.mp3',
  audioUkUrl: undefined,
  definitions: [
    {
      id: 'def-noun',
      partOfSpeech: 'noun',
      definition: { en: 'a material thing' },
      pronunciation: null,
      examples: [],
    },
    {
      id: 'def-verb',
      partOfSpeech: 'verb',
      definition: { en: 'to express disapproval' },
      pronunciation: {
        phoneticUs: '/əbˈdʒɛkt/',
        phoneticUk: '/əbˈdʒekt/',
        audioUsUrl: '/audio/object-verb-us.mp3',
        audioUkUrl: null,
      },
      examples: [],
    },
  ],
};

describe('SEED-12 definition pronunciation', () => {
  const speak = vi.fn();

  beforeEach(() => {
    speak.mockReset();
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should render speaker button only for accents with audio on a heteronym word', () => {
    render(<WordPronunciationButtons word={heteronymWord} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveTextContent('US');
    expect(buttons[0]).toHaveTextContent('/ˈɑːbdʒɪkt/');
    expect(screen.getByText('/ˈɒbdʒɪkt/')).toBeInTheDocument();
  });

  it('should show own pronunciation beside verb meaning and report failure without speech fallback', async () => {
    render(
      <div>
        <WordDefinitionItem
          definition={heteronymWord.definitions[0]}
          term={heteronymWord.term}
          onNavigateRelation={vi.fn()}
        />
        <WordDefinitionItem
          definition={heteronymWord.definitions[1]}
          term={heteronymWord.term}
          onNavigateRelation={vi.fn()}
        />
      </div>,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveTextContent('/əbˈdʒɛkt/');
    expect(screen.getByText('/əbˈdʒekt/')).toBeInTheDocument();

    fireEvent.click(buttons[0]);
    await act(async () => {
      FakeAudio.last.onerror?.();
      FakeAudio.last.rejectPlay(new Error('NotSupportedError'));
    });

    expect(speak).not.toHaveBeenCalled();
    expect(buttons[0]).toHaveTextContent('Audio could not load');
  });
});
