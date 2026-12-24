import type { UserInfo } from '@/services/auth';
import { JWT_ACCESS_TOKEN_KEY } from '@/shared/constants';
import { cookieHelper } from '@lumen/utils';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AuthState {
  user: UserInfo | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSessionExpired: boolean;

  setAuth: (
    user: UserInfo,
    accessToken?: string,
    refreshToken?: string,
  ) => void;
  updateUser: (user: Partial<UserInfo>) => void;
  setLoading: (isLoading: boolean) => void;
  clearAuth: () => void;
  expireSession: () => void;
  resetSessionExpired: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: true,
        isSessionExpired: false,

        setAuth: (user, accessToken, refreshToken) => {
          cookieHelper.set(JWT_ACCESS_TOKEN_KEY, 'true', {
            expires: 7,
            path: '/',
          });
          set((state) => ({
            user,
            accessToken: accessToken || state.accessToken,
            refreshToken: refreshToken || state.refreshToken,
            isAuthenticated: true,
            isSessionExpired: false,
          }));
        },

        updateUser: (userUpdates) =>
          set((state) => ({
            user: state.user ? { ...state.user, ...userUpdates } : null,
          })),

        setLoading: (isLoading) => set({ isLoading }),

        clearAuth: () => {
          cookieHelper.remove(JWT_ACCESS_TOKEN_KEY, { path: '/' });
          if (typeof window !== 'undefined') {
            try {
              localStorage.removeItem('lumen_progress_dashboard_cache');
              localStorage.removeItem('lumen_heatmap_cache');
            } catch {
              // ignore
            }
          }
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isSessionExpired: false,
          });
        },

        expireSession: () => {
          cookieHelper.remove(JWT_ACCESS_TOKEN_KEY, { path: '/' });
          if (typeof window !== 'undefined') {
            try {
              localStorage.removeItem('lumen_progress_dashboard_cache');
              localStorage.removeItem('lumen_heatmap_cache');
            } catch {
              // ignore
            }
          }
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isSessionExpired: true,
          });
        },

        resetSessionExpired: () => set({ isSessionExpired: false }),
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
          isAuthenticated: state.isAuthenticated,
        }),
      },
    ),
    { name: 'AuthStore' },
  ),
);
