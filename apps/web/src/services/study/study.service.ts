import { CoreService } from '../core';
import { ApiEndpointEnum } from '@/shared/constants';
import { BaseResponse } from '@lumen/shared-api';
import { registry } from './study.registry';
import {
  ForecastDay,
  RecordReviewsRequest,
  RecordReviewsResponse,
  ResetWordResponse,
  StudyQueueParams,
  StudyQueueResponse,
  StudySettings,
  UndoReviewResponse,
} from './study.types';

export class StudyService extends CoreService {
  getQueue(
    params: StudyQueueParams,
  ): Promise<BaseResponse<StudyQueueResponse>> {
    return this._get<StudyQueueResponse>(ApiEndpointEnum.STUDY_QUEUE, params, {
      mapperScope: 'payload',
    });
  }

  getForecast(): Promise<BaseResponse<ForecastDay[]>> {
    return this._get<ForecastDay[]>(ApiEndpointEnum.STUDY_FORECAST);
  }

  recordReviews(
    payload: RecordReviewsRequest,
    options?: { disabledToast?: boolean },
  ): Promise<BaseResponse<RecordReviewsResponse>> {
    return this._post<RecordReviewsResponse>(
      ApiEndpointEnum.STUDY_REVIEWS,
      payload,
      options,
    );
  }

  undoReview(
    id: string,
    options?: { disabledToast?: boolean },
  ): Promise<BaseResponse<UndoReviewResponse>> {
    return this._post<UndoReviewResponse>(
      ApiEndpointEnum.STUDY_REVIEW_UNDO,
      undefined,
      { pathParams: { id }, ...options },
    );
  }

  resetWord(wordId: string): Promise<BaseResponse<ResetWordResponse>> {
    return this._post<ResetWordResponse>(
      ApiEndpointEnum.STUDY_WORD_RESET,
      undefined,
      { pathParams: { wordId } },
    );
  }

  getSettings(): Promise<BaseResponse<StudySettings>> {
    return this._get<StudySettings>(ApiEndpointEnum.STUDY_SETTINGS);
  }

  updateSettings(payload: StudySettings): Promise<BaseResponse<StudySettings>> {
    return this._put<StudySettings>(ApiEndpointEnum.STUDY_SETTINGS, payload);
  }
}

export const studyService = StudyService.getInstance(registry);
