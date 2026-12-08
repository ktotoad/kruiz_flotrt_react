/**
 * Глобальное хранилище авторизации: текущий пользователь и профиль.
 * После логина данные приходят с бэкенда; при заходе в профиль загружаем через getMe().
 */
import { create } from 'zustand';
import { getMe, logout as logoutApi } from '@/shared/api/authApi';

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  error: null,

  setUser: (user) => set({ user, error: null }),
  clearUser: () => set({ user: null, error: null }),

  /**
   * Загрузить текущего пользователя по сессии (getMe).
   * При 401 user остаётся null.
   */
  loadUser: async () => {
    set({ loading: true, error: null });
    try {
      const data = await getMe();
      set({ user: data.user, loading: false, error: null });
      return data.user;
    } catch (err) {
      set({ user: null, loading: false, error: err.message || null });
      return null;
    }
  },

  /**
   * Выход: сбрасываем сессию на бэкенде и очищаем стейт.
   * Возвращает true при успехе, false при ошибке.
   */
  logout: async () => {
    try {
      await logoutApi();
    } catch {
      // Даже если запрос упал — очищаем локальный стейт
    }
    set({ user: null, error: null });
  },
}));
