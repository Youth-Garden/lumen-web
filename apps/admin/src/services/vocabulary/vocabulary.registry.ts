import { ApiEndpointEnum } from '@/shared/enums';
import {
  HttpMethod,
  registryKey,
  type MapperRegistry,
} from '@lumen/shared-api';

import {
  adminWordDetailMapper,
  adminWordImpactMapper,
  adminWordListMapper,
  bulkMutationResultMapper,
} from './vocabulary.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_WORDS)]:
    adminWordListMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_WORD_DETAIL)]:
    adminWordDetailMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_WORD_IMPACT)]:
    adminWordImpactMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.ADMIN_WORDS_BULK_IMPACT)]:
    adminWordImpactMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.ADMIN_WORDS_BULK_LEVEL)]:
    bulkMutationResultMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.ADMIN_WORDS_BULK_DELETE)]:
    bulkMutationResultMapper,
};
