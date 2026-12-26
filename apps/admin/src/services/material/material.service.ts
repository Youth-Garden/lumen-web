import { ApiEndpointEnum } from '@/shared/enums';
import { ADMIN_ERROR_CODES } from '@/shared/utils/bulk-result';
import {
  formatUrl,
  type BaseResponse,
  type RequestConfig,
} from '@lumen/shared-api';

import { CoreService } from '../core';
import { registry } from './material.registry';
import type {
  AdminMaterialDetail,
  AdminMaterialListParams,
  AdminMaterialPage,
  AdminMaterialUpdatePayload,
} from './material.types';

const UPDATE_CONFIG: RequestConfig = {
  callerHandledCodes: [ADMIN_ERROR_CODES.VERSION_CONFLICT],
};

export class MaterialService extends CoreService {
  getMaterials(
    params: AdminMaterialListParams,
  ): Promise<BaseResponse<AdminMaterialPage>> {
    return this._get<AdminMaterialPage>(
      ApiEndpointEnum.ADMIN_MATERIALS,
      params,
    );
  }

  getMaterialDetail(id: string): Promise<BaseResponse<AdminMaterialDetail>> {
    return this._get<AdminMaterialDetail>(
      formatUrl(ApiEndpointEnum.ADMIN_MATERIAL_DETAIL, { id }),
    );
  }

  updateMaterial(
    id: string,
    payload: AdminMaterialUpdatePayload,
  ): Promise<BaseResponse<{ version: number }>> {
    return this._put<{ version: number }>(
      formatUrl(ApiEndpointEnum.ADMIN_MATERIAL_DETAIL, { id }),
      payload,
      UPDATE_CONFIG,
    );
  }
}

export const materialService = MaterialService.getInstance(registry);
