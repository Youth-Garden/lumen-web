import { ApiEndpointEnum } from '@/shared/constants';
import { useAuthStore } from '@/store/auth.store';
import { BaseApiService, MapperRegistry } from '@lumen/shared-api';
import { toast } from 'sonner';
import { renewAccessToken, syncSession } from './session-refresh';

export abstract class CoreService extends BaseApiService {
  constructor(mappers?: MapperRegistry) {
    super({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
      mappers,
      onError: (_errors, message) => {
        toast.error(message, { id: message });
      },
      onNetworkError: (message) => {
        toast.error(message, { id: 'network-error' });
      },
    });

    this.axiosInstance.interceptors.request.use((reqConfig) => {
      syncSession();
      const token = useAuthStore.getState().accessToken;
      if (token) {
        reqConfig.headers.Authorization = `Bearer ${token}`;
      }
      return reqConfig;
    });

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (!originalRequest) {
          return Promise.reject(error);
        }

        const is401 =
          error.response?.status === 401 ||
          error.response?.data?.statusCode === 401;

        if (!is401 || originalRequest._retry) {
          return Promise.reject(error);
        }

        const requestUrl = originalRequest.url || '';
        const isAuthEndpoint =
          requestUrl.includes(ApiEndpointEnum.LOGIN) ||
          requestUrl.includes(ApiEndpointEnum.GOOGLE_LOGIN) ||
          requestUrl.includes(ApiEndpointEnum.REFRESH_TOKEN) ||
          requestUrl.includes(ApiEndpointEnum.LOGOUT);

        if (isAuthEndpoint) {
          return Promise.reject(error);
        }

        const authStore = useAuthStore.getState();

        if (authStore.isAuthenticated && authStore.refreshToken) {
          originalRequest._retry = true;
          const rejectedToken = String(
            originalRequest.headers.Authorization ?? '',
          ).replace('Bearer ', '');
          await renewAccessToken(rejectedToken);
          return this.axiosInstance(originalRequest);
        }

        if (authStore.accessToken) {
          authStore.expireSession();
        } else {
          authStore.clearAuth();
        }

        return Promise.reject(error);
      },
    );
  }
}
