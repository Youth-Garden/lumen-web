import { ApiError } from '@lumen/shared-api';
import { describe, expect, it } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import vi from '@/shared/i18n/messages/vi.json';

import { getApiErrorTextKey } from '../api-error';

const createError = (status: number, code = `HTTP_ERROR_${status}`) =>
  new ApiError('English text of the API', { code }, true, status);

const read = (messages: object, key: string): unknown =>
  key
    .split('.')
    .reduce<unknown>(
      (group, part) => (group as Record<string, unknown>)?.[part],
      messages,
    );

describe('getApiErrorTextKey', () => {
  it.each([
    ['AUTH_INVALID_CREDENTIALS', 401, 'Error.wrongSignInCode'],
    ['AUTH_EMAIL_SEND_FAILED', 502, 'Error.emailSendFailed'],
    ['AUTH_ACCOUNT_LOCKED', 403, 'Auth.Login.accountLocked'],
    ['VOCAB_WORD_NOT_FOUND', 404, 'Error.wordNotFound'],
    ['VOCAB_FLASHCARD_NOT_FOUND', 404, 'Error.wordNotFound'],
    ['VOCAB_WORD_ALREADY_EXISTS', 409, 'Error.wordAlreadyExists'],
    ['VOCAB_FLASHCARD_ALREADY_EXISTS', 409, 'Error.wordAlreadyInFolder'],
    ['VOCAB_FOLDER_NOT_FOUND', 404, 'Error.folderNotFound'],
    ['VOCAB_NOT_FOLDER_OWNER', 403, 'Error.notFolderOwner'],
    ['VOCAB_REVIEW_NOT_FOUND', 404, 'Error.reviewNotUndoable'],
    ['VOCAB_REVIEW_NOT_UNDOABLE', 409, 'Error.reviewNotUndoable'],
    ['PROGRESS_INSUFFICIENT_POINTS', 400, 'Error.insufficientPoints'],
    [
      'PROGRESS_STREAK_FREEZE_LIMIT_REACHED',
      400,
      'Error.streakFreezeLimitReached',
    ],
    ['MATERIAL_NOT_FOUND', 404, 'Error.lessonNotFound'],
    ['MATERIAL_TRANSCRIPT_NOT_FOUND', 404, 'Error.lessonNotFound'],
  ])('should use the text of %s when the API sends it', (code, status, key) => {
    expect(getApiErrorTextKey(createError(status, code))).toBe(key);
    expect(read(vi, key)).toEqual(expect.any(String));
    expect(read(en, key)).toEqual(expect.any(String));
  });

  it.each([
    [400, 'Error.validationFailed'],
    [401, 'Error.sessionExpired'],
    [403, 'Error.forbidden'],
    [404, 'Error.notFound'],
    [409, 'Error.unknown'],
    [429, 'Error.tooManyRequests'],
    [500, 'Error.unknown'],
  ])(
    'should use the text of the status when %i has no own code',
    (status, key) => {
      expect(getApiErrorTextKey(createError(status))).toBe(key);
      expect(read(vi, key)).toEqual(expect.any(String));
    },
  );

  it('should not mention a code when Google sign-in is refused', () => {
    const data = { code: 'AUTH_INVALID_CREDENTIALS' };
    const key = getApiErrorTextKey(
      new ApiError('failed', data, true, 401, '/api/iam/google-login'),
    );

    expect(key).toBe('Error.googleSignInRefused');
    expect(read(vi, key)).toEqual(expect.any(String));
    expect(read(en, key)).toEqual(expect.any(String));
  });

  it('should use the connection text when no answer came back', () => {
    expect(getApiErrorTextKey(null)).toBe('Error.networkError');
  });
});
