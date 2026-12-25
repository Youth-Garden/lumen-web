import { getApiErrorCode } from '@lumen/shared-api';

export const ADMIN_ERROR_CODES = {
  SELECTION_CHANGED: 'ADMIN_SELECTION_CHANGED',
  SELECTION_TOO_LARGE: 'ADMIN_SELECTION_TOO_LARGE',
  VERSION_CONFLICT: 'ADMIN_VERSION_CONFLICT',
  DELETE_IMPACT_CHANGED: 'VOCAB_DELETE_IMPACT_CHANGED',
} as const;

export type BulkErrorOutcome =
  | { kind: 'selection_changed' }
  | { kind: 'selection_too_large' }
  | { kind: 'other' };

export function classifyBulkError(error: unknown): BulkErrorOutcome {
  const code = getApiErrorCode(error);
  if (code === ADMIN_ERROR_CODES.SELECTION_CHANGED) {
    return { kind: 'selection_changed' };
  }
  if (code === ADMIN_ERROR_CODES.SELECTION_TOO_LARGE) {
    return { kind: 'selection_too_large' };
  }
  return { kind: 'other' };
}

export function isVersionConflictError(error: unknown): boolean {
  return getApiErrorCode(error) === ADMIN_ERROR_CODES.VERSION_CONFLICT;
}

export function isDeleteImpactChangedError(error: unknown): boolean {
  return getApiErrorCode(error) === ADMIN_ERROR_CODES.DELETE_IMPACT_CHANGED;
}
