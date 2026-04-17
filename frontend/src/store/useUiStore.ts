import { create } from 'zustand';

interface UiState {
  pageTitle: string;
  setPageTitle: (title: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  pageTitle: 'Dashboard',
  setPageTitle: (pageTitle) => set({ pageTitle }),
}));
