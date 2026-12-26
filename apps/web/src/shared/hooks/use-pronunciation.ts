'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PronunciationAccent } from '@/services/vocabulary';

export interface PronunciationOptions {
  term: string;
  audioUrl?: string;
  audioUsUrl?: string;
  audioUkUrl?: string;
  accent?: PronunciationAccent;
  allowSpeechFallback?: boolean;
}

export function usePronunciation() {
  const [playingAccent, setPlayingAccent] =
    useState<PronunciationAccent | null>(null);
  const [failedAudioUrl, setFailedAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastPlayTimeRef = useRef<number>(0);
  const lastKeyRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        const audio = audioRef.current;
        // Clearing `src` fires `error`; drop the ref first so it is ignored.
        audioRef.current = null;
        audio.pause();
        audio.src = '';
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakWithSynthesis = useCallback(
    (term: string, targetAccent: PronunciationAccent) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setPlayingAccent(null);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(term);
        const targetLanguage = targetAccent === 'uk' ? 'en-GB' : 'en-US';
        utterance.lang = targetLanguage;
        utterance.rate = 0.88;

        const availableVoices = window.speechSynthesis.getVoices();
        const matchedVoice = availableVoices.find(
          (voice) =>
            voice.lang.toLowerCase() === targetLanguage.toLowerCase() ||
            voice.lang
              .toLowerCase()
              .replace('_', '-')
              .startsWith(targetLanguage.toLowerCase()),
        );

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onstart = () => setPlayingAccent(targetAccent);
        utterance.onend = () => setPlayingAccent(null);
        utterance.onerror = () => setPlayingAccent(null);

        window.speechSynthesis.speak(utterance);
      } catch {
        setPlayingAccent(null);
      }
    },
    [],
  );

  const stopPronunciation = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingAccent(null);
  }, []);

  const playPronunciation = useCallback(
    (options: PronunciationOptions) => {
      const selectedAccent = options.accent || PronunciationAccent.US;
      const allowSpeechFallback = options.allowSpeechFallback !== false;
      const remoteAudioUrl =
        selectedAccent === PronunciationAccent.UK
          ? options.audioUkUrl
          : options.audioUsUrl || options.audioUrl;

      const now = Date.now();
      const currentKey = `${options.term}-${selectedAccent}-${remoteAudioUrl || 'tts'}`;

      if (
        now - lastPlayTimeRef.current < 350 &&
        lastKeyRef.current === currentKey
      ) {
        return;
      }
      lastPlayTimeRef.current = now;
      lastKeyRef.current = currentKey;

      stopPronunciation();
      setFailedAudioUrl(null);

      if (!remoteAudioUrl) {
        if (allowSpeechFallback) {
          speakWithSynthesis(options.term, selectedAccent);
        }
        return;
      }

      setPlayingAccent(selectedAccent);

      const audio = new Audio();
      audioRef.current = audio;
      audio.preload = 'auto';
      audio.src = remoteAudioUrl;

      // One failure is reported by both `onerror` and `play()`, possibly after
      // the audio was stopped; only the first report for the current audio counts.
      const handleFailure = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setPlayingAccent(null);
        if (allowSpeechFallback) {
          speakWithSynthesis(options.term, selectedAccent);
        } else {
          setFailedAudioUrl(remoteAudioUrl);
        }
      };

      audio.onended = () => {
        if (audioRef.current === audio) setPlayingAccent(null);
      };
      audio.onerror = handleFailure;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err: unknown) => {
          const errorName = (err as Error)?.name;
          if (errorName !== 'AbortError') handleFailure();
        });
      }
    },
    [speakWithSynthesis, stopPronunciation],
  );

  return {
    playPronunciation,
    stopPronunciation,
    isPlaying: Boolean(playingAccent),
    playingAccent,
    failedAudioUrl,
  };
}
