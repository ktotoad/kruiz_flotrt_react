import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Лимит только для UI ± на речном круизе (Tourists). */
const MAX_ADULTS = 2;

/** Состав взрослых для моря: как в query SeaCategoriesV2, без обрезки до 2. */
const SEA_PARTY_ADULTS_MAX = 30;

function normalizeSeaPartyAdults(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 1) return 1;
  return Math.min(Math.floor(v), SEA_PARTY_ADULTS_MAX);
}

export const useCabinsStore = create(
  persist(
    (set, get) => ({
      cabinsData: null,
      isSeaCruise: false,
      selectedCabinTypeId: null,
      selectedCabin: null,
      selectedCabinPrice: null,
      adultCount: 1,
      /** Для моря: число детей из query SeaCategoriesV2 (только отображение). */
      seaChildrenCount: 0,

      /** Сохранённый круиз для корзины/профиля (один объект для демо). */
      savedCruise: null,

      /**
       * @param {Object} data
       * @param {boolean} [isSeaCruise=false]
       * @param {{ adults?: number, children?: number } | null} [party] — adults/children из URL (CruisesDetail) и запросов кают; река и море
       */
      setCabinsData: (data, isSeaCruise = false, party = null) =>
        set({
          cabinsData: data,
          isSeaCruise,
          ...(party != null && typeof party === 'object'
            ? {
                ...(party.adults != null
                  ? { adultCount: normalizeSeaPartyAdults(party.adults) }
                  : {}),
                ...(isSeaCruise
                  ? {
                      seaChildrenCount:
                        party.children != null && party.children !== ''
                          ? Math.max(0, Math.floor(Number(party.children)) || 0)
                          : 0,
                    }
                  : { seaChildrenCount: 0 }),
              }
            : !isSeaCruise
              ? { adultCount: 1, seaChildrenCount: 0 }
              : {}),
        }),
      setSelectedCabinType: (typeId) => set({ selectedCabinTypeId: typeId }),

      selectCabin: (cabin) => {
        const { cabinsData } = get();
        const priceData = cabinsData?.prices?.[cabin.type_id] ?? null;
        /** adultCount задаётся из ?adults= в setCabinsData — при выборе каюты не сбрасываем */
        set({ selectedCabin: cabin, selectedCabinPrice: priceData });
      },

      /**
       * Итог по GET /cruises/:id/cabins/search (река): total — на весь состав, не «× взрослых».
       * В main_bottom.adult кладём условную цену за человека для строки тарифа в UI.
       */
      applyRiverCabinSearchPricing: (totalRub, rawApi) =>
        set((s) => {
          if (!s.selectedCabinPrice || !s.selectedCabin) return {};
          const ac = Math.max(1, Math.floor(Number(s.adultCount)) || 1);
          const total = Number(totalRub);
          const per = Number.isFinite(total) ? Math.round(total / ac) : 0;
          return {
            selectedCabinPrice: {
              ...s.selectedCabinPrice,
              isRiverSearchTotal: true,
              riverCabinSearchTotal: total,
              riverCabinSearch: rawApi,
              prices: {
                ...s.selectedCabinPrice.prices,
                main_bottom: {
                  ...(s.selectedCabinPrice.prices?.main_bottom || {}),
                  adult: per,
                },
                main_bottom_currencies: {
                  ...(s.selectedCabinPrice.prices?.main_bottom_currencies || {}),
                  rub: per,
                },
              },
            },
          };
        }),

      revertRiverSearchPricingToStatic: () =>
        set((s) => {
          if (!s.selectedCabin) return {};
          const priceData = s.cabinsData?.prices?.[s.selectedCabin.type_id] ?? null;
          return { selectedCabinPrice: priceData };
        }),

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
        const partyTotalRub = tariff.priceWithDues?.rub ?? tariff.price?.rub ?? 0;
        const virtualPrice = {
          type_name: typeTitle,
          /** Бэкенд кладёт в CruiseOrderSelectedCabin.cabin_type_name из cabinPrice.name */
          name: typeTitle,
          type_description: category.descriptions,
          /** Бэкенд: cabin_type_description из cabinPrice.description */
          description: category.descriptions || '',
          /** Итог по составу из SeaCategoriesV2 (adults/children в query); не умножать на adultCount */
          isSeaPartyTotal: true,
          prices: {
            main_bottom: { adult: partyTotalRub },
            main_bottom_currencies: { rub: partyTotalRub },
          },
          seaTariff: tariff,
          seaCategory: category,
          seaFareId: tariffKey,
        };

        const partyAdults = normalizeSeaPartyAdults(get().adultCount);

        set({
          selectedCabin: virtualCabin,
          selectedCabinPrice: virtualPrice,
          adultCount: partyAdults,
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
        set({ selectedCabin: null, selectedCabinPrice: null }),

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
          seaChildrenCount: 0,
        }),
    }),
    {
      name: 'cabins-store',
      partialize: (state) => ({ savedCruise: state.savedCruise }),
    },
  ),
);