import { create } from 'zustand';

export const useHistoryFilterStore = create((set) => ({
  typeFilter: 'tour', // 'all' | 'cruise' | 'tour' | 'avia' | 'hotel'
  setTypeFilter: (type) => set({ typeFilter: type }),
  resetTypeFilter: () => set({ typeFilter: 'tour' }),
}));