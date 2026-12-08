/**
 * React Query хуки для Infoflot API (круизы).
 */
import { useQuery } from '@tanstack/react-query';
import { fetchPointsInRoutes, fetchCitiesDepartures } from '../infoflotApi';

/**
 * Хук для получения списка точек на маршрутах (город прибытия / направление).
 * @param {string} type - Тип таба: riverAsOnMainSite, fromSochiAsOnMainSite, ...
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат React Query { data: { count, data }, ... }
 */
export const usePointsInRoutes = (type, enabled = true) => {
  return useQuery({
    queryKey: ['infoflot', 'points-in-routes', type],
    queryFn: () => fetchPointsInRoutes(type),
    enabled: enabled && !!type,
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};

/**
 * Хук для получения списка городов отправления круизов по России и СНГ.
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат React Query { data: { count, data }, ... }
 */
export const useCitiesDepartures = (enabled = true) => {
  return useQuery({
    queryKey: ['infoflot', 'cities-departures'],
    queryFn: fetchCitiesDepartures,
    enabled: !!enabled,
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};
