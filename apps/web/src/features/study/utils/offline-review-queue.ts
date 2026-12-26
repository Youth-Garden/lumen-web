import type { StudyReviewItem } from '@/services/study';

export type PendingReviewStatus = 'pending' | 'sending' | 'attempted';

export interface PendingReviewOperation {
  type: 'review';
  id: string;
  wordId: string;
  term: string;
  status: PendingReviewStatus;
  payload: StudyReviewItem;
}

export interface PendingUndoOperation {
  type: 'undo';
  id: string;
  reviewId: string;
  wordId: string;
  term: string;
}

export type PendingStudyOperation =
  | PendingReviewOperation
  | PendingUndoOperation;

const STORAGE_PREFIX = 'lumen_pending_reviews_';

const getStorageKey = (userId: string) => `${STORAGE_PREFIX}${userId}`;

export function createReviewId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID().toLowerCase();
  }
  const bytes = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 256),
  );
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function readPendingOperations(userId: string): PendingStudyOperation[] {
  if (!userId || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingStudyOperation[]) : [];
  } catch {
    return [];
  }
}

export function writePendingOperations(
  userId: string,
  operations: PendingStudyOperation[],
): void {
  if (!userId || typeof window === 'undefined') return;
  try {
    const key = getStorageKey(userId);
    if (operations.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(operations));
    }
  } catch {
    // Ignore storage quota failures.
  }
}

export function enqueuePendingReview(
  userId: string,
  operation: Omit<PendingReviewOperation, 'type' | 'status'>,
): PendingStudyOperation[] {
  const current = readPendingOperations(userId);
  const next: PendingStudyOperation[] = [
    ...current,
    { ...operation, type: 'review', status: 'pending' },
  ];
  writePendingOperations(userId, next);
  return next;
}

export function updatePendingReviewStatus(
  userId: string,
  reviewId: string,
  status: PendingReviewStatus,
): PendingStudyOperation[] {
  const current = readPendingOperations(userId);
  const next = current.map((operation) =>
    operation.type === 'review' && operation.id === reviewId
      ? { ...operation, status }
      : operation,
  );
  writePendingOperations(userId, next);
  return next;
}

export function removePendingOperation(
  userId: string,
  operationId: string,
): PendingStudyOperation[] {
  const current = readPendingOperations(userId);
  const next = current.filter((operation) => operation.id !== operationId);
  writePendingOperations(userId, next);
  return next;
}

export function enqueuePendingUndo(
  userId: string,
  reviewId: string,
  wordId: string,
  term: string,
): { droppedLocally: boolean; operations: PendingStudyOperation[] } {
  const current = readPendingOperations(userId);
  const matching = current.find(
    (operation): operation is PendingReviewOperation =>
      operation.type === 'review' && operation.id === reviewId,
  );

  // Never tried to send: drop locally and send nothing.
  if (matching && matching.status === 'pending') {
    const next = current.filter((operation) => operation.id !== reviewId);
    writePendingOperations(userId, next);
    return { droppedLocally: true, operations: next };
  }

  const next: PendingStudyOperation[] = [
    ...current,
    {
      type: 'undo',
      id: `undo:${reviewId}`,
      reviewId,
      wordId,
      term,
    },
  ];
  writePendingOperations(userId, next);
  return { droppedLocally: false, operations: next };
}

export function clearPendingOperationsForUser(userId: string): void {
  if (!userId || typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getStorageKey(userId));
  } catch {
    // Ignore storage failures.
  }
}
