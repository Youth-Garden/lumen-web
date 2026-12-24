import type { UserInfo } from '@/services/auth';
import { JWT_ACCESS_TOKEN_KEY } from '@/shared/constants';
import { cookieHelper } from '@lumen/utils';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export const AUTH_STORAGE_KEY = 'auth-storage';

interface AuthState {
  user: UserInfo | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSessionExpired: boolean;
  isAccountSwitched: boolean;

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
        isAccountSwitched: false,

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
        name: AUTH_STORAGE_KEY,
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

type StoredSession = Pick<
  AuthState,
  'user' | 'accessToken' | 'refreshToken' | 'isAuthenticated'
>;

function readStoredSession(): StoredSession | null {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored).state : null;
  } catch {
    return null;
  }
}

export function syncAuthFromStorage(): void {
  const stored = readStoredSession();
  const current = useAuthStore.getState();
  if (!stored || stored.accessToken === current.accessToken) return;

  useAuthStore.setState({
    user: stored.user,
    accessToken: stored.accessToken,
    refreshToken: stored.refreshToken,
    isAuthenticated: stored.isAuthenticated,
    isSessionExpired: current.isAuthenticated && !stored.isAuthenticated,
    isAccountSwitched:
      current.isAccountSwitched ||
      Boolean(
        current.user && stored.user && current.user.id !== stored.user.id,
      ),
  });
}
