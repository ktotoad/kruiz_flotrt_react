import { create } from 'zustand';

export const useNewsFilterStore = create((set) => ({
    activeCategory: 'all',
    setActiveCategory: (category) => set({ activeCategory: category }),
}));