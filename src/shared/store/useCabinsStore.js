import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_ADULTS = 2;

export const useCabinsStore = create(
  persist(
    (set, get) => ({
      cabinsData: null,
      isSeaCruise: false,
      selectedCabinTypeId: null,
      selectedCabin: null,
      selectedCabinPrice: null,
      adultCount: 1,

      /** Сохранённый круиз для корзины/профиля (один объект для демо). */
      savedCruise: null,

      setCabinsData: (data, isSeaCruise = false) =>
        set({ cabinsData: data, isSeaCruise }),
      setSelectedCabinType: (typeId) => set({ selectedCabinTypeId: typeId }),

      selectCabin: (cabin) => {
        const { cabinsData } = get();
        const priceData = cabinsData?.prices?.[cabin.type_id] ?? null;
        set({ selectedCabin: cabin, selectedCabinPrice: priceData, adultCount: 1 });
      },

      /**
       * Выбор категории морского круиза.
       * @param {Object} category — категория из SeaCategoriesV2
       * @param {string} tariffKey — ключ тарифа (e.g. 'BASE')
       * @param {Object|null} shipCabin — конкретная каюта из ship.cabins (опционально)
       */
      selectSeaCategory: (category, tariffKey = 'BASE', shipCabin = null) => {
        const tariff = category.tariffs?.[tariffKey];
        if (!tariff) return;

        const deckLabel = shipCabin
          ? shipCabin.deck?.name || ''
          : (category.decks || []).map((d) => d.shortName || d.name).join(', ');

        const virtualCabin = {
          type_id: category.id,
          name: shipCabin?.name || category.title,
          deck: deckLabel,
          /** Бэкенд create_cruise_order_from_payload читает deck_name, не deck */
          deck_name: deckLabel,
          deck_id: shipCabin?.deck?.id || null,
          main_places: shipCabin?.places?.main ?? undefined,
          additional_places: shipCabin?.places?.additional ?? undefined,
          isSea: true,
          category_id: category.id,
          fare_id: tariffKey,
          friendlyName: category.friendlyName,
          cabinArea: category.cabinArea,
          placesTotal: category.placesTotal,
          photos: category.photos,
          shipCabinId: shipCabin?.id || null,
        };

        const typeTitle = `${category.friendlyName} (${category.title})`;
        const virtualPrice = {
          type_name: typeTitle,
          /** Бэкенд кладёт в CruiseOrderSelectedCabin.cabin_type_name из cabinPrice.name */
          name: typeTitle,
          type_description: category.descriptions,
          /** Бэкенд: cabin_type_description из cabinPrice.description */
          description: category.descriptions || '',
          prices: {
            main_bottom: { adult: tariff.priceWithDues?.rub ?? tariff.price?.rub ?? 0 },
            main_bottom_currencies: { rub: tariff.priceWithDues?.rub ?? tariff.price?.rub ?? 0 },
          },
          seaTariff: tariff,
          seaCategory: category,
          seaFareId: tariffKey,
        };

        set({
          selectedCabin: virtualCabin,
          selectedCabinPrice: virtualPrice,
          adultCount: 1,
        });
      },

      /**
       * Сохраняет полный снимок круиза + каюту в кэш для отображения в ЛК.
       * @param {{ cruise: Object, cabin: Object, cabinPrice: Object, ship: Object, adultCount: number }} payload
       */
      saveCruiseToCart: (payload) => {
        const { cabinsData } = get();
        set({ savedCruise: { ...payload, cabinsData } });
      },

      clearSavedCruise: () => set({ savedCruise: null }),

      clearSelectedCabin: () =>
        set({ selectedCabin: null, selectedCabinPrice: null, adultCount: 1 }),

      incrementAdults: () =>
        set((s) => ({ adultCount: Math.min(s.adultCount + 1, MAX_ADULTS) })),

      decrementAdults: () =>
        set((s) => ({ adultCount: Math.max(s.adultCount - 1, 1) })),

      clearCabins: () =>
        set({
          cabinsData: null,
          isSeaCruise: false,
          selectedCabinTypeId: null,
          selectedCabin: null,
          selectedCabinPrice: null,
          adultCount: 1,
        }),
    }),
    {
      name: 'cabins-store',
      partialize: (state) => ({ savedCruise: state.savedCruise }),
    },
  ),
);