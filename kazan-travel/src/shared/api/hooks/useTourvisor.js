/**
 * React Query хуки для работы с Tourvisor API
 */
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import {
  fetchDepartures,
  fetchCountries,
  fetchCurrencies,
  fetchHotelGroupServices,
  fetchHotelTypes,
  fetchMeals,
  fetchOperators,
  fetchRegions,
  fetchHotels,
} from '../tourvisorApi';

/**
 * Хук для получения списка городов вылета
 * @returns {Object} Результат запроса React Query
 */
export const useDepartures = () => {
  return useQuery({
    queryKey: ['tourvisor', 'departures'],
    queryFn: fetchDepartures,
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка стран
 * @param {number} departureId - ID города вылета
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useCountries = (departureId, enabled = true) => {
  return useQuery({
    queryKey: ['tourvisor', 'countries', departureId],
    queryFn: () => fetchCountries(departureId),
    enabled: enabled && !!departureId,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка валют
 * @returns {Object} Результат запроса React Query
 */
export const useCurrencies = () => {
  return useQuery({
    queryKey: ['tourvisor', 'currencies'],
    queryFn: fetchCurrencies,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка услуг отеля
 * @param {number} countryId - ID страны
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useHotelGroupServices = (countryId, enabled = true) => {
  return useQuery({
    queryKey: ['tourvisor', 'hotel-group-services', countryId],
    queryFn: () => fetchHotelGroupServices(countryId),
    enabled: enabled && !!countryId,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка типов отелей
 * @param {number} countryId - ID страны
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useHotelTypes = (countryId, enabled = true) => {
  return useQuery({
    queryKey: ['tourvisor', 'hotel-types', countryId],
    queryFn: () => fetchHotelTypes(countryId),
    enabled: enabled && !!countryId,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка типов питания
 * @returns {Object} Результат запроса React Query
 */
export const useMeals = () => {
  return useQuery({
    queryKey: ['tourvisor', 'meals'],
    queryFn: fetchMeals,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка туроператоров
 * @param {number} departureId - ID города вылета
 * @param {number} countryId - ID страны
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useOperators = (departureId, countryId, enabled = true) => {
  return useQuery({
    queryKey: ['tourvisor', 'operators', departureId, countryId],
    queryFn: () => fetchOperators(departureId, countryId),
    enabled: enabled && !!departureId && !!countryId,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка курортов
 * @param {number} countryId - ID страны
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useRegions = (countryId, enabled = true) => {
  return useQuery({
    queryKey: ['tourvisor', 'regions', countryId],
    queryFn: () => fetchRegions(countryId),
    enabled: enabled && !!countryId,
    staleTime:  5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка отелей
 * @param {number} countryId - ID страны
 * @param {Object} options - Параметры запроса
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useHotels = (countryId, options = {}, enabled = true) => {
  const optionsKey = JSON.stringify(options || {});
  return useQuery({
    queryKey: ['tourvisor', 'hotels', countryId, optionsKey],
    queryFn: () => fetchHotels(countryId, options),
    enabled: enabled && !!countryId,
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};

/** Размер страницы списка отелей при бесконечной подгрузке */
export const HOTELS_PAGE_SIZE = 100;

/**
 * Список отелей с подгрузкой по страницам (для скролла в фильтре).
 */
export const useHotelsInfinite = (countryId, options = {}, enabled = true) => {
  const rest = { ...(options || {}) };
  delete rest.page;
  delete rest.limit;
  const optionsKey = JSON.stringify(rest || {});
  return useInfiniteQuery({
    queryKey: ['tourvisor', 'hotels', 'infinite', countryId, optionsKey],
    queryFn: ({ pageParam }) =>
      fetchHotels(countryId, {
        ...rest,
        page: pageParam,
        limit: HOTELS_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _all, lastPageParam) => {
      const raw = lastPage;
      const items = Array.isArray(raw)
        ? raw
        : raw?.data || raw?.hotels || [];
      if (!Array.isArray(items) || items.length < HOTELS_PAGE_SIZE) {
        return undefined;
      }
      return lastPageParam + 1;
    },
    enabled: enabled && !!countryId,
    staleTime: 5 * 60 * 1000,
  });
};
