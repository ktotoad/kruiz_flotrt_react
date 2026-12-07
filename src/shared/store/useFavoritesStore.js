import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const FAVORITES_TTL = 2 * 60 * 60 * 1000; // 2 часа в миллисекундах
const normalizeId = (id) => (id === null || id === undefined ? null : String(id));
const normalizeCruisesIdArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  const normalized = arr.map(normalizeId).filter(Boolean);
  return Array.from(new Set(normalized));
};
const isCruiseStillValid = (id, cruisesAddedAt, now = Date.now()) => {
  const addedAt = cruisesAddedAt?.[id];
  return Number.isFinite(addedAt) && now - addedAt < FAVORITES_TTL;
};

export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      favorites: [], // Добавленные в избранное
      cruisesId: [], // Идентификаторы круизов в избранном
      cruisesAddedAt: {}, // Метка времени добавления круизов в избранное

      toggleFavorite: (tour) => {
        const current = get().favorites;
        const existsIndex = current.findIndex((item) => item.id === tour.id);

        if (existsIndex !== -1) {
          // Удаляем
          set({
            favorites: current.filter((_, i) => i !== existsIndex),
          });
        } else {
          // Добавляем с меткой времени
          set({
            favorites: [
              ...current,
              {
                id: tour.id,
                addedAt: Date.now(),
                tour,
              },
            ],
          });
        }
      },

      isFavorite: (tourId) => {
        return get().favorites.some((item) => item.id === tourId);
      },

      toggleCruiseFavorite: (cruiseId) => {
        const normalizedCruiseId = normalizeId(cruiseId);
        if (!normalizedCruiseId) return;

        const current = get().cruisesId;
        const currentAddedAt = get().cruisesAddedAt || {};
        const exists =
          current.includes(normalizedCruiseId) &&
          isCruiseStillValid(normalizedCruiseId, currentAddedAt);
        const nextAddedAt = { ...currentAddedAt };

        if (exists) {
          delete nextAddedAt[normalizedCruiseId];
          set({
            cruisesId: current.filter((id) => id !== normalizedCruiseId),
            cruisesAddedAt: nextAddedAt,
          });
          return;
        }

        // Если запись была просрочена, обновляем метку и оставляем только одно вхождение id.
        nextAddedAt[normalizedCruiseId] = Date.now();
        set({
          cruisesId: Array.from(new Set([...current, normalizedCruiseId])),
          cruisesAddedAt: nextAddedAt,
        });
      },

      isCruiseFavorite: (cruiseId) => {
        const normalizedCruiseId = normalizeId(cruiseId);
        if (!normalizedCruiseId) return false;
        const { cruisesId, cruisesAddedAt } = get();
        if (!cruisesId.includes(normalizedCruiseId)) return false;

        if (isCruiseStillValid(normalizedCruiseId, cruisesAddedAt)) return true;

        // Лениво удаляем просроченный id, чтобы "сердце" не залипало.
        const nextAddedAt = { ...(cruisesAddedAt || {}) };
        delete nextAddedAt[normalizedCruiseId];
        set({
          cruisesId: cruisesId.filter((id) => id !== normalizedCruiseId),
          cruisesAddedAt: nextAddedAt,
        });
        return false;
      },

      // Метод для очистки просроченных (вызывать при загрузке страницы / избранного)
      cleanExpired: () => {
        const now = Date.now();
        const current = get().favorites;
        const valid = current.filter((item) => now - item.addedAt < FAVORITES_TTL);
        const currentCruises = get().cruisesId || [];
        const currentCruisesAddedAt = get().cruisesAddedAt || {};
        const validCruises = currentCruises.filter((id) =>
          isCruiseStillValid(id, currentCruisesAddedAt, now)
        );
        const nextCruisesAddedAt = {};
        validCruises.forEach((id) => {
          nextCruisesAddedAt[id] = currentCruisesAddedAt[id];
        });

        if (
          valid.length !== current.length ||
          validCruises.length !== currentCruises.length
        ) {
          set({
            favorites: valid,
            cruisesId: validCruises,
            cruisesAddedAt: nextCruisesAddedAt,
          });
        }
      },

      clearFavorites: () => set({ favorites: [] }),
      clearCruiseFavorites: () => set({ cruisesId: [], cruisesAddedAt: {} }),
    }),
    {
      name: 'kuda-favorites',
      partialize: (state) => ({
        favorites: state.favorites,
        cruisesId: state.cruisesId,
        cruisesAddedAt: state.cruisesAddedAt,
      }),
      version: 3,
      migrate: (persistedState) => {
        if (!persistedState || typeof persistedState !== 'object') return persistedState;
        const normalizedCruisesId = normalizeCruisesIdArray(persistedState.cruisesId);
        const persistedCruisesAddedAt =
          persistedState.cruisesAddedAt && typeof persistedState.cruisesAddedAt === 'object'
            ? persistedState.cruisesAddedAt
            : {};
        const normalizedCruisesAddedAt = {};
        normalizedCruisesId.forEach((id) => {
          const ts = Number(persistedCruisesAddedAt[id]);
          // Старые записи без timestamp считаем просроченными.
          normalizedCruisesAddedAt[id] = Number.isFinite(ts) ? ts : 0;
        });

        return {
          ...persistedState,
          cruisesId: normalizedCruisesId,
          cruisesAddedAt: normalizedCruisesAddedAt,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.cleanExpired?.();
      },
    }
  )
);
