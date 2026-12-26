import { ApiEndpointEnum } from '@/shared/enums';
import { ADMIN_ERROR_CODES } from '@/shared/utils/bulk-result';
import {
  formatUrl,
  type BaseResponse,
  type RequestConfig,
} from '@lumen/shared-api';

import { CoreService } from '../core';
import { registry } from './vocabulary.registry';
import {
  VocabularyErrorCode,
  type AdminWordDetail,
  type AdminWordImpact,
  type AdminWordListParams,
  type AdminWordPage,
  type AdminWordPayload,
  type BulkDeleteWordsPayload,
  type BulkMutationResult,
  type BulkWordLevelPayload,
} from './vocabulary.types';

const WRITE_CONFIG: RequestConfig = {
  callerHandledCodes: [
    VocabularyErrorCode.WORD_ALREADY_EXISTS,
    VocabularyErrorCode.VERSION_CONFLICT,
  ],
};

const BULK_CONFIG: RequestConfig = {
  callerHandledCodes: [
    ADMIN_ERROR_CODES.SELECTION_CHANGED,
    ADMIN_ERROR_CODES.SELECTION_TOO_LARGE,
    VocabularyErrorCode.DELETE_IMPACT_CHANGED,
  ],
};

export class VocabularyService extends CoreService {
  getWords(params: AdminWordListParams): Promise<BaseResponse<AdminWordPage>> {
    return this._get<AdminWordPage>(ApiEndpointEnum.ADMIN_WORDS, params);
  }

  getWordDetail(id: string): Promise<BaseResponse<AdminWordDetail>> {
    return this._get<AdminWordDetail>(
      formatUrl(ApiEndpointEnum.ADMIN_WORD_DETAIL, { id }),
    );
  }

  getWordImpact(id: string): Promise<BaseResponse<AdminWordImpact>> {
    return this._get<AdminWordImpact>(
      formatUrl(ApiEndpointEnum.ADMIN_WORD_IMPACT, { id }),
    );
  }

  getBulkImpact(ids: string[]): Promise<BaseResponse<AdminWordImpact>> {
    return this._post<AdminWordImpact>(
      ApiEndpointEnum.ADMIN_WORDS_BULK_IMPACT,
      { ids },
    );
  }

  createWord(payload: AdminWordPayload): Promise<BaseResponse<{ id: string }>> {
    return this._post<{ id: string }>(
      ApiEndpointEnum.ADMIN_WORDS,
      payload,
      WRITE_CONFIG,
    );
  }

  updateWord(
    id: string,
    payload: AdminWordPayload,
  ): Promise<BaseResponse<{ version: number }>> {
    return this._put<{ version: number }>(
      formatUrl(ApiEndpointEnum.ADMIN_WORD_DETAIL, { id }),
      payload,
      WRITE_CONFIG,
    );
  }

  bulkUpdateLevel(
    payload: BulkWordLevelPayload,
  ): Promise<BaseResponse<BulkMutationResult>> {
    return this._post<BulkMutationResult>(
      ApiEndpointEnum.ADMIN_WORDS_BULK_LEVEL,
      payload,
      BULK_CONFIG,
    );
  }

  bulkDeleteWords(
    payload: BulkDeleteWordsPayload,
  ): Promise<BaseResponse<BulkMutationResult>> {
    return this._post<BulkMutationResult>(
      ApiEndpointEnum.ADMIN_WORDS_BULK_DELETE,
      payload,
      BULK_CONFIG,
    );
  }
}

export const vocabularyService = VocabularyService.getInstance(registry);
