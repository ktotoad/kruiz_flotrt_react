import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export {
  TOUR_FILTER_CONSTRAINTS,
  buildTourFilterValidation,
  parseDdMmYyyy,
} from "./tourFilterConstraints";

const defaultFilters = () => ({
  tourMode: "with_flight",
  dateFrom: null,
  dateTo: null,
  hotelClass: null,
  hotelType: null,
  hotelSearch: "",
  hotelIds: [],
  regionIds: [],
  meal: null,
  rating: null,
  services: null,
  budget: {
    min: null,
    max: null,
    currency: "rub",
  },
  sort: { value: "popularity", text: "По популярности" },
  departureCity: null,
  destinationCountry: null,
  nightsFrom: 7,
  nightsTo: 14,
  adults: 2,
  children: [],
  operatorIds: [],
  onlyCharter: true,
});

const toursFilterStorage = createJSONStorage(() => {
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }
  return window.localStorage;
});

export const useToursFilterStore = create(
  persist(
    (set) => ({
      filters: defaultFilters(),

      search: {
        id: null,
        startedAt: null,
      },

      setFilter: (key, value) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [key]: value,
          },
        })),

      setDateRange: ({ from, to }) =>
        set((state) => ({
          filters: {
            ...state.filters,
            dateFrom: from,
            dateTo: to,
          },
        })),

      setSearch: (patch) =>
        set((state) => ({
          search: {
            ...state.search,
            ...(patch || {}),
          },
        })),

      resetSearch: () =>
        set({
          search: {
            id: null,
            startedAt: null,
          },
        }),

      setAllFilters: (newFilters) => set({ filters: { ...newFilters } }),

      resetFilters: () =>
        set({
          filters: defaultFilters(),
        }),

      setDefaultsFromApi: (departureCities, destinationCountries) =>
        set((state) => {
          let newFilters = { ...state.filters };

          if (!newFilters.departureCity) {
            const kazan = departureCities.find((opt) =>
              opt.label.toLowerCase().includes("казань"),
            );
            if (kazan) newFilters.departureCity = kazan;
          }

          if (!newFilters.destinationCountry) {
            const turkey = destinationCountries.find((opt) =>
              opt.label.toLowerCase().includes("турция"),
            );
            if (turkey) newFilters.destinationCountry = turkey;
          }

          return { filters: newFilters };
        }),
    }),
    {
      name: "kuda-tours-filter",
      partialize: (state) => ({ filters: state.filters }),
      storage: toursFilterStorage,
      skipHydration: true,
    },
  ),
);
