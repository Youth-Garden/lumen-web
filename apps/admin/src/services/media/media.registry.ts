import { ApiEndpointEnum } from '@/shared/enums';
import {
  HttpMethod,
  registryKey,
  type MapperRegistry,
} from '@lumen/shared-api';

import {
  mediaAssetDetailMapper,
  mediaAssetMapper,
  mediaListMapper,
} from './media.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_MEDIA)]: mediaListMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_MEDIA_DETAIL)]:
    mediaAssetDetailMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.ADMIN_MEDIA)]: mediaAssetMapper,
};
