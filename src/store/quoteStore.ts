import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuoteItem } from '../lib/types';
import { mergeBasketItem } from '../lib/utils';

interface QuoteStoreState {
  items: QuoteItem[];
  addItem: (item: QuoteItem) => void;
  updateQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  clearBasket: () => void;
}

export const useQuoteStore = create<QuoteStoreState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (incoming) =>
        set((state) => ({
          items: mergeBasketItem(state.items, incoming),
        })),
      updateQuantity: (index, quantity) =>
        set((state) => {
          const next = [...state.items];
          if (!next[index]) return state;
          next[index] = { ...next[index], quantity: Math.max(1, Math.round(quantity || 1)) };
          return { items: next };
        }),
      removeItem: (index) =>
        set((state) => ({
          items: state.items.filter((_, idx) => idx !== index),
        })),
      clearBasket: () => set({ items: [] }),
    }),
    {
      name: 'zenth_quote_basket_v1',
    }
  )
);
