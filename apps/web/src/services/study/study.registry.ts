import { HttpMethod, MapperRegistry, registryKey } from '@lumen/shared-api';
import { ApiEndpointEnum } from '@/shared/constants';
import {
  forecastDayMapper,
  recordReviewsMapper,
  resetWordMapper,
  studyQueueMapper,
  studySettingsMapper,
  undoReviewMapper,
} from './study.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.STUDY_QUEUE)]: studyQueueMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.STUDY_FORECAST)]:
    forecastDayMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.STUDY_REVIEWS)]:
    recordReviewsMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.STUDY_REVIEW_UNDO)]:
    undoReviewMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.STUDY_WORD_RESET)]:
    resetWordMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.STUDY_SETTINGS)]:
    studySettingsMapper,
  [registryKey(HttpMethod.PUT, ApiEndpointEnum.STUDY_SETTINGS)]:
    studySettingsMapper,
};
