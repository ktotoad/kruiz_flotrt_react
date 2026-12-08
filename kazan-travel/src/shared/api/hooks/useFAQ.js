/**
 * React Query хук для работы с FAQ
 */
import { useQuery } from '@tanstack/react-query';
import { fetchFAQ } from '../faqApi';

/**
 * Хук для получения списка FAQ
 * @returns {Object} Результат запроса React Query
 */
export const useFAQ = () => {
  return useQuery({
    queryKey: ['faq'],
    queryFn: fetchFAQ,
    staleTime: 0,
  });
};
