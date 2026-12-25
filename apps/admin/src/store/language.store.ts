import { Locale } from '@lumen/utils';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      locale: Locale.VI,
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'lumen-admin-language' },
  ),
);
