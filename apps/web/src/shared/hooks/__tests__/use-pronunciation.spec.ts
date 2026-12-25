import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePronunciation } from '../use-pronunciation';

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

const failAudio = (audio: FakeAudio) =>
  act(async () => {
    audio.onerror?.();
    audio.rejectPlay(new Error('NotSupportedError'));
  });

describe('usePronunciation', () => {
  const speak = vi.fn();

  beforeEach(() => {
    speak.mockReset();
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(public text: string) {}
      },
    );
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const play = (term: string) => {
    const hook = renderHook(() => usePronunciation());
    act(() => {
      hook.result.current.playPronunciation({ term, audioUrl: 'x.mp3' });
    });
    return hook;
  };

  it('should read the word once when its audio fails', async () => {
    play('apple');
    await failAudio(FakeAudio.last);

    expect(speak).toHaveBeenCalledOnce();
    expect(speak.mock.calls[0]?.[0]).toMatchObject({ text: 'apple' });
  });

  it('should not read a word whose audio was stopped', async () => {
    const { result } = play('apple');
    act(() => result.current.stopPronunciation());
    await failAudio(FakeAudio.last);

    expect(speak).not.toHaveBeenCalled();
  });

  it('should not read a word after leaving the page', async () => {
    const { unmount } = play('apple');
    unmount();
    await failAudio(FakeAudio.last);

    expect(speak).not.toHaveBeenCalled();
  });

  it('should not read the previous word after another one starts', async () => {
    const { result } = play('apple');
    const previous = FakeAudio.last;
    act(() => {
      result.current.playPronunciation({ term: 'budget', audioUrl: 'y.mp3' });
    });
    await failAudio(previous);

    expect(speak).not.toHaveBeenCalled();
  });

  it('should never use browser speech when fallback is disabled and no file exists', () => {
    const { result } = renderHook(() => usePronunciation());
    act(() => {
      result.current.playPronunciation({
        term: 'object',
        allowSpeechFallback: false,
      });
    });

    expect(speak).not.toHaveBeenCalled();
    expect(result.current.failedAudioUrl).toBeNull();
  });

  it('should record failure without browser speech when fallback is disabled and audio fails', async () => {
    const { result } = renderHook(() => usePronunciation());
    act(() => {
      result.current.playPronunciation({
        term: 'object',
        audioUsUrl: '/audio/object-verb-us.mp3',
        allowSpeechFallback: false,
      });
    });
    await failAudio(FakeAudio.last);

    expect(speak).not.toHaveBeenCalled();
    expect(result.current.failedAudioUrl).toBe('/audio/object-verb-us.mp3');
  });
});
