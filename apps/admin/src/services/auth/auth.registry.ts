import { ApiEndpointEnum } from '@/shared/enums';
import {
  HttpMethod,
  registryKey,
  type MapperRegistry,
} from '@lumen/shared-api';
import { accessMapper, sessionMapper } from './auth.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.POST, ApiEndpointEnum.LOGIN)]: sessionMapper,
  [registryKey(HttpMethod.POST, ApiEndpointEnum.GOOGLE_LOGIN)]: sessionMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.MY_ACCESS)]: accessMapper,
};
