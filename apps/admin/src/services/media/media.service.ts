import { ApiEndpointEnum } from '@/shared/enums';
import {
  formatUrl,
  type BaseResponse,
  type RequestConfig,
} from '@lumen/shared-api';

import { CoreService } from '../core';
import { registry } from './media.registry';
import {
  MediaErrorCode,
  MediaPreset,
  type MediaAsset,
  type MediaAssetDetail,
  type MediaAssetPage,
  type MediaListParams,
} from './media.types';

const UPLOAD_CONFIG: RequestConfig = {
  callerHandledCodes: [
    MediaErrorCode.INVALID_FILE,
    MediaErrorCode.TOO_LARGE,
    MediaErrorCode.STORAGE_FAILED,
  ],
};

const DELETE_CONFIG: RequestConfig = {
  callerHandledCodes: [MediaErrorCode.IN_USE],
};

export class MediaService extends CoreService {
  getMediaList(params: MediaListParams): Promise<BaseResponse<MediaAssetPage>> {
    return this._get<MediaAssetPage>(ApiEndpointEnum.ADMIN_MEDIA, params);
  }

  getMediaDetail(id: string): Promise<BaseResponse<MediaAssetDetail>> {
    return this._get<MediaAssetDetail>(
      formatUrl(ApiEndpointEnum.ADMIN_MEDIA_DETAIL, { id }),
    );
  }

  uploadMedia(
    file: File,
    preset: MediaPreset,
    onProgress?: (percent: number) => void,
  ): Promise<BaseResponse<MediaAsset>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('preset', preset);

    return this._post<MediaAsset>(ApiEndpointEnum.ADMIN_MEDIA, formData, {
      ...UPLOAD_CONFIG,
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.round((event.loaded * 100) / event.total));
      },
    });
  }

  deleteMedia(id: string): Promise<BaseResponse<void>> {
    return this._delete<void>(
      formatUrl(ApiEndpointEnum.ADMIN_MEDIA_DETAIL, { id }),
      DELETE_CONFIG,
    );
  }
}

export const mediaService = MediaService.getInstance(registry);
