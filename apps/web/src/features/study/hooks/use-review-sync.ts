'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getHttpStatus } from '@lumen/shared-api';

import {
  studyService,
  type StudyReviewItem,
} from '@/services/study';
import type { NextIntervals, WordMemory } from '@/services/vocabulary';
import { useAuthStore } from '@/store/auth.store';

import {
  enqueuePendingReview,
  enqueuePendingUndo,
  readPendingOperations,
  removePendingOperation,
  updatePendingReviewStatus,
} from '../utils/offline-review-queue';
import { invalidateStudyData } from './use-study';

export type ReviewSyncNotice =
  | { type: 'offline' }
  | { type: 'validation_error' }
  | { type: 'undo_queued_failed'; term: string };

export interface UseReviewSyncOptions {
  onWordStateUpdated?: (
    wordId: string,
    memory: WordMemory | null,
    nextIntervals: NextIntervals | null,
    reviewId?: string,
  ) => void;
  onNotice?: (notice: ReviewSyncNotice) => void;
}

export type UndoExecutionResult =
  | { status: 'undone'; memory?: WordMemory; nextIntervals?: NextIntervals }
  | { status: 'queued' }
  | { status: 'not_undoable' }
  | { status: 'server_error' };

export function useReviewSync({
  onWordStateUpdated,
  onNotice,
}: UseReviewSyncOptions = {}) {
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const queryClient = useQueryClient();
  const [pendingCount, setPendingCount] = useState(() =>
    userId ? readPendingOperations(userId).length : 0,
  );
  const inFlightRef = useRef<Map<string, Promise<void>>>(new Map());
  const isFlushingRef = useRef(false);
  const hasShownOfflineNoticeRef = useRef(false);
  const validationBlockedRef = useRef(false);

  const syncCount = useCallback(
    (targetUserId: string) => {
      setPendingCount(
        targetUserId ? readPendingOperations(targetUserId).length : 0,
      );
    },
    [],
  );

  useEffect(() => {
    syncCount(userId);
    hasShownOfflineNoticeRef.current = false;
    validationBlockedRef.current = false;
  }, [userId, syncCount]);

  const flushQueue = useCallback(async () => {
    if (!userId || isFlushingRef.current || validationBlockedRef.current) {
      return;
    }

    const operations = readPendingOperations(userId);
    if (operations.length === 0) {
      setPendingCount(0);
      return;
    }

    isFlushingRef.current = true;
    let didMutateServer = false;

    try {
      for (const operation of operations) {
        if (operation.type === 'review') {
          updatePendingReviewStatus(userId, operation.id, 'sending');
          try {
            const response = await studyService.recordReviews(
              {
                sentAt: new Date().toISOString(),
                reviews: [operation.payload],
              },
              { disabledToast: true },
            );
            removePendingOperation(userId, operation.id);
            syncCount(userId);
            didMutateServer = true;

            const result = response.data?.results?.[0];
            if (result) {
              onWordStateUpdated?.(
                result.wordId,
                result.memory,
                result.nextIntervals,
                result.id,
              );
            }
          } catch (error) {
            const status = getHttpStatus(error);
            if (status === 400) {
              updatePendingReviewStatus(userId, operation.id, 'attempted');
              validationBlockedRef.current = true;
              onNotice?.({ type: 'validation_error' });
              break;
            }
            updatePendingReviewStatus(userId, operation.id, 'attempted');
            if (!hasShownOfflineNoticeRef.current) {
              hasShownOfflineNoticeRef.current = true;
              onNotice?.({ type: 'offline' });
            }
            break;
          }
        } else {
          try {
            const response = await studyService.undoReview(operation.reviewId, {
              disabledToast: true,
            });
            removePendingOperation(userId, operation.id);
            syncCount(userId);
            didMutateServer = true;
            if (response.data) {
              onWordStateUpdated?.(
                response.data.wordId,
                response.data.memory,
                response.data.nextIntervals,
              );
            }
          } catch (error) {
            const status = getHttpStatus(error);
            if (status === 404 || status === 409) {
              removePendingOperation(userId, operation.id);
              syncCount(userId);
              onNotice?.({ type: 'undo_queued_failed', term: operation.term });
              continue;
            }
            break;
          }
        }
      }
    } finally {
      isFlushingRef.current = false;
      if (didMutateServer) {
        invalidateStudyData(queryClient);
      }
    }
  }, [userId, queryClient, syncCount, onWordStateUpdated, onNotice]);

  useEffect(() => {
    if (!userId) return;
    const handleOnline = () => {
      hasShownOfflineNoticeRef.current = false;
      validationBlockedRef.current = false;
      void flushQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [userId, flushQueue]);

  const submitReview = useCallback(
    (payload: StudyReviewItem, term: string) => {
      if (!userId) return;
      enqueuePendingReview(userId, {
        id: payload.id,
        wordId: payload.wordId,
        term,
        payload,
      });
      syncCount(userId);

      const sendPromise = (async () => {
        updatePendingReviewStatus(userId, payload.id, 'sending');
        try {
          const response = await studyService.recordReviews(
            { sentAt: new Date().toISOString(), reviews: [payload] },
            { disabledToast: true },
          );
          removePendingOperation(userId, payload.id);
          syncCount(userId);
          const result = response.data?.results?.[0];
          if (result) {
            onWordStateUpdated?.(
              result.wordId,
              result.memory,
              result.nextIntervals,
              result.id,
            );
          }
          invalidateStudyData(queryClient);
        } catch (error) {
          const status = getHttpStatus(error);
          updatePendingReviewStatus(userId, payload.id, 'attempted');
          if (status === 400) {
            validationBlockedRef.current = true;
            onNotice?.({ type: 'validation_error' });
          } else if (!hasShownOfflineNoticeRef.current) {
            hasShownOfflineNoticeRef.current = true;
            onNotice?.({ type: 'offline' });
          }
        } finally {
          inFlightRef.current.delete(payload.id);
        }
      })();

      inFlightRef.current.set(payload.id, sendPromise);
    },
    [userId, queryClient, syncCount, onWordStateUpdated, onNotice],
  );

  const undoReview = useCallback(
    async (
      reviewId: string,
      wordId: string,
      term: string,
    ): Promise<UndoExecutionResult> => {
      if (!userId) return { status: 'server_error' };

      const inFlight = inFlightRef.current.get(reviewId);
      if (inFlight) {
        await inFlight;
      }

      const operations = readPendingOperations(userId);
      const pendingMatch = operations.find(
        (operation) => operation.type === 'review' && operation.id === reviewId,
      );

      if (pendingMatch) {
        const { droppedLocally } = enqueuePendingUndo(
          userId,
          reviewId,
          wordId,
          term,
        );
        syncCount(userId);
        return droppedLocally ? { status: 'undone' } : { status: 'queued' };
      }

      try {
        const response = await studyService.undoReview(reviewId, {
          disabledToast: true,
        });
        if (response.data) {
          onWordStateUpdated?.(
            response.data.wordId,
            response.data.memory,
            response.data.nextIntervals,
          );
        }
        invalidateStudyData(queryClient);
        return {
          status: 'undone',
          memory: response.data?.memory,
          nextIntervals: response.data?.nextIntervals,
        };
      } catch (error) {
        const status = getHttpStatus(error);
        if (status === 404 || status === 409) {
          return { status: 'not_undoable' };
        }
        if (status === undefined) {
          enqueuePendingUndo(userId, reviewId, wordId, term);
          syncCount(userId);
          return { status: 'queued' };
        }
        return { status: 'server_error' };
      }
    },
    [userId, queryClient, syncCount, onWordStateUpdated],
  );

  return {
    pendingCount,
    submitReview,
    undoReview,
    flushQueue,
  };
}
