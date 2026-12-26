import { ApiEndpointEnum } from '@/shared/enums';
import {
  HttpMethod,
  registryKey,
  type MapperRegistry,
} from '@lumen/shared-api';

import {
  adminMaterialDetailMapper,
  adminMaterialListMapper,
} from './material.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_MATERIALS)]:
    adminMaterialListMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_MATERIAL_DETAIL)]:
    adminMaterialDetailMapper,
};
