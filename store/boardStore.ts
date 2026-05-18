import { create } from 'zustand';
import { Card, ColumnType } from '@/types';

interface BoardStore {
  cards: Card[];
  setCards: (cards: Card[]) => void;
  addCard: (card: Card) => void;
  updateCard: (id: string, updates: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  moveCard: (id: string, column: ColumnType, order: number) => void;
}

export const useBoardStore = create<BoardStore>((set) => ({
  cards: [],
  setCards: (cards) => set({ cards }),
  addCard: (card) =>
    set((state) => ({
      cards: state.cards.some((c) => c.id === card.id)
        ? state.cards
        : [...state.cards, card],
    })),
  updateCard: (id, updates) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  deleteCard: (id) =>
    set((state) => ({ cards: state.cards.filter((c) => c.id !== id) })),
  moveCard: (id, column, order) =>
    set((state) => ({
      cards: state.cards.map((c) =>
        c.id === id ? { ...c, column, order } : c
      ),
    })),
}));
