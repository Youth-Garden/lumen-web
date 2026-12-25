import type { SessionTokens } from '@lumen/shared-api';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const SESSION_STORAGE_KEY = 'lumen-admin-auth';

interface SessionState extends SessionTokens {
  /** The server ended the session, as opposed to the person signing out. */
  hasExpired: boolean;
  signIn: (tokens: SessionTokens) => void;
  signOut: () => void;
  expire: () => void;
}

const NO_TOKENS: SessionTokens = { accessToken: null, refreshToken: null };

const pickTokens = ({ accessToken, refreshToken }: SessionTokens) => ({
  accessToken,
  refreshToken,
});

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      ...NO_TOKENS,
      hasExpired: false,
      signIn: (tokens) => set({ ...pickTokens(tokens), hasExpired: false }),
      signOut: () => set({ ...NO_TOKENS, hasExpired: false }),
      expire: () => set({ ...NO_TOKENS, hasExpired: true }),
    }),
    { name: SESSION_STORAGE_KEY, partialize: (state) => pickTokens(state) },
  ),
);

/** Takes over a refresh or a sign-out made in another tab. */
export function syncSessionFromStorage(): void {
  const stored = localStorage.getItem(SESSION_STORAGE_KEY);
  const tokens: SessionTokens = stored ? JSON.parse(stored).state : NO_TOKENS;
  if (tokens.accessToken === useSessionStore.getState().accessToken) return;

  useSessionStore.setState({ ...pickTokens(tokens), hasExpired: false });
}

export function getAccountId(accessToken: string | null): string | null {
  const payload = accessToken?.split('.')[1];
  if (!payload) return null;
  return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).sub;
}
