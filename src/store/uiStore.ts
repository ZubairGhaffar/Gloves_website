import { create } from 'zustand';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UiState {
  quoteDrawerOpen: boolean;
  searchModalOpen: boolean;
  announcementDismissed: boolean;
  toasts: ToastItem[];
  setQuoteDrawerOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  dismissAnnouncement: () => void;
  pushToast: (message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  quoteDrawerOpen: false,
  searchModalOpen: false,
  announcementDismissed: false,
  toasts: [],
  setQuoteDrawerOpen: (open) => set({ quoteDrawerOpen: open }),
  setSearchModalOpen: (open) => set({ searchModalOpen: open }),
  dismissAnnouncement: () => set({ announcementDismissed: true }),
  pushToast: (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, message, type }] }));
    window.setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4200);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
