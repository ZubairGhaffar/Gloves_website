import { create } from 'zustand';
import type { AdminUser } from '../lib/types';

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  checked: boolean;
  setSession: (user: AdminUser, token?: string | null) => void;
  clearSession: () => void;
  markChecked: () => void;
}

// Held strictly in JS memory — never persisted to localStorage or sessionStorage
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  checked: false,
  setSession: (user, token = null) => set({ user, token, checked: true }),
  clearSession: () => set({ user: null, token: null, checked: true }),
  markChecked: () => set({ checked: true }),
}));
