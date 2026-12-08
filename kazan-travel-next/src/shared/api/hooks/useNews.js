/**
 * React Query хуки для работы с новостями
 */
import { useQuery } from '@tanstack/react-query';
import { fetchNews, fetchNewsDetail, fetchCategories } from '../newsApi';

/**
 * Хук для получения списка новостей
 * @param {Object} params - Параметры запроса
 * @returns {Object} Результат запроса React Query
 */
export const useNews = (params = {}) => {
  return useQuery({
    queryKey: ['news', params],
    queryFn: () => fetchNews(params),
    staleTime: 0, // 5 минут
  });
};

/**
 * Хук для получения детальной информации о новости
 * @param {number} id - ID новости
 * @param {boolean} enabled - Включить/выключить запрос
 * @returns {Object} Результат запроса React Query
 */
export const useNewsDetail = (id, enabled = true) => {
  return useQuery({
    queryKey: ['news', 'detail', id],
    queryFn: () => fetchNewsDetail(id),
    enabled: enabled && !!id,
    staleTime: 0, // 5 минут
  });
};

/**
 * Хук для получения списка категорий
 * @returns {Object} Результат запроса React Query
 */
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 0, // 30 минут (категории редко меняются)
  });
};
