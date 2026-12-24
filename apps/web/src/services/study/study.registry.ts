import { ApiEndpointEnum } from '@/shared/constants';
import {
  HttpMethod,
  MapperRegistry,
  registryKey,
  idResponseMapper,
} from '@lumen/shared-api';
import { dueWordMapper } from './study.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.STUDY_WORDS_DUE)]: dueWordMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.STUDY_FLASHCARDS_REVIEW)]:
    idResponseMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.STUDY_FLASHCARDS_REVIEW_BATCH)]:
    idResponseMapper,
};
