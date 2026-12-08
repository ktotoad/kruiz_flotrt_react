import { create } from 'zustand';

export const useNewsModalStore = create((set) => ({
  isOpen: false,
  currentSlide: null, // { id, title, img, type, date, text? }

  openModal: (slide) => set({ isOpen: true, currentSlide: slide }),
  closeModal: () => set({ isOpen: false, currentSlide: null }),
}));