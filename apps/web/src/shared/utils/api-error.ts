import { ApiEndpointEnum } from '@/shared/constants';
import { getApiErrorCode, type ApiError } from '@lumen/shared-api';

const UNAUTHORIZED = 401;

const TEXT_KEY_BY_CODE: Record<string, string> = {
  AUTH_ACCOUNT_LOCKED: 'Auth.Login.accountLocked',
  AUTH_EMAIL_SEND_FAILED: 'Error.emailSendFailed',
  AUTH_INVALID_CREDENTIALS: 'Error.wrongSignInCode',
  MATERIAL_NOT_FOUND: 'Error.lessonNotFound',
  MATERIAL_TRANSCRIPT_NOT_FOUND: 'Error.lessonNotFound',
  PROGRESS_INSUFFICIENT_POINTS: 'Error.insufficientPoints',
  PROGRESS_STREAK_FREEZE_LIMIT_REACHED: 'Error.streakFreezeLimitReached',
  VOCAB_FLASHCARD_ALREADY_EXISTS: 'Error.wordAlreadyInFolder',
  VOCAB_FLASHCARD_NOT_FOUND: 'Error.wordNotFound',
  VOCAB_FOLDER_NOT_FOUND: 'Error.folderNotFound',
  VOCAB_NOT_FOLDER_OWNER: 'Error.notFolderOwner',
  VOCAB_REVIEW_NOT_FOUND: 'Error.reviewNotUndoable',
  VOCAB_REVIEW_NOT_UNDOABLE: 'Error.reviewNotUndoable',
  VOCAB_WORD_ALREADY_EXISTS: 'Error.wordAlreadyExists',
  VOCAB_WORD_NOT_FOUND: 'Error.wordNotFound',
};

const TEXT_KEY_BY_STATUS: Record<number, string> = {
  400: 'Error.validationFailed',
  401: 'Error.sessionExpired',
  403: 'Error.forbidden',
  404: 'Error.notFound',
  429: 'Error.tooManyRequests',
};

/** The texts of the API are English and for developers, so they are never shown. */
export function getApiErrorTextKey(error: ApiError | null): string {
  if (!error) return 'Error.networkError';
  if (
    error.status === UNAUTHORIZED &&
    error.endpoint === ApiEndpointEnum.GOOGLE_LOGIN
  ) {
    return 'Error.googleSignInRefused';
  }

  return (
    TEXT_KEY_BY_CODE[getApiErrorCode(error) ?? ''] ??
    TEXT_KEY_BY_STATUS[error.status ?? 0] ??
    'Error.unknown'
  );
}
