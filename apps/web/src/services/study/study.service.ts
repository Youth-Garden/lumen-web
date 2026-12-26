import { CoreService } from '../core';
import { ApiEndpointEnum } from '@/shared/constants';
import { BaseResponse } from '@lumen/shared-api';
import { toReviewRequest } from './study.mappers';
import { registry } from './study.registry';
import {
  BatchReviewFlashcardsPayload,
  DueWord,
  ReviewFlashcardPayload,
} from './study.types';

export class StudyService extends CoreService {
  listDueWords(params?: {
    folderId?: string;
    topic?: string;
    limit?: number;
    page?: number;
    includeNew?: boolean;
  }): Promise<BaseResponse<DueWord[]>> {
    return this._get<DueWord[]>(ApiEndpointEnum.STUDY_WORDS_DUE, params);
  }

  reviewFlashcard(
    payload: ReviewFlashcardPayload,
  ): Promise<BaseResponse<void>> {
    return this._post<void>(
      ApiEndpointEnum.STUDY_FLASHCARDS_REVIEW,
      toReviewRequest(payload),
    );
  }

  batchReviewFlashcards(
    payload: BatchReviewFlashcardsPayload,
  ): Promise<BaseResponse<void>> {
    return this._post<void>(ApiEndpointEnum.STUDY_FLASHCARDS_REVIEW_BATCH, {
      reviews: payload.reviews.map(toReviewRequest),
    });
  }
}

export const studyService = StudyService.getInstance(registry);
