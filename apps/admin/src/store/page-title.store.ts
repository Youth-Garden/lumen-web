import { create } from 'zustand';

interface PageTitleState {
  title: string;
}

/** Title of the open page, shown in the top bar. */
export const usePageTitleStore = create<PageTitleState>()(() => ({
  title: '',
}));
