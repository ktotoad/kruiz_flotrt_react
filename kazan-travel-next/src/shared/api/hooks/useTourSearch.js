import { useQuery, useQueryClient } from '@tanstack/react-query';
import {useEffect} from 'react';
import {
  fetchTourSearchStatus,
  fetchTourSearchResults,
  continueTourSearch,
} from '@/shared/api/tourvisorApi';

// Хук возвращает результаты поиска по searchId
export const useTourSearchResults = (searchId) => {
  const queryClient = useQueryClient();

  // Основные результаты поиска (список отелей/туров)
  const {
    data: rawHotels = [],
    isLoading: isResultsLoading,
    error: resultsError,
  } = useQuery({
    queryKey: ['tourSearchResults', searchId],
    queryFn: async () => {
      if (!searchId) return [];
      const results = await fetchTourSearchResults(searchId, { limit: 200 });
      return Array.isArray(results) ? results : [];
    },
    enabled: !!searchId,
    staleTime: 5 * 60 * 1000,   // 5 минут — данные считаются свежими
    gcTime: 30 * 60 * 1000,     // кэш живёт 30 минут
  });

  // Статус выполнения поиска (progress, status и т.д.)
  const {
    data: statusData = null,
    isLoading: isStatusLoading,
    error: statusError,
  } = useQuery({
    queryKey: ['tourSearchStatus', searchId],
    queryFn: async () => {
      if (!searchId) return null;
      return fetchTourSearchStatus(searchId, { operatorStatus: false });
    },
    enabled: !!searchId,
    // Поллинг каждые 5 секунд, пока поиск не завершён
    refetchInterval: (data) => {
      if (!data) return false;
      const progress = Number(data.progress);
      const status = String(data.status || '').toLowerCase();
      if (progress === 100 || status === 'finished' || status === 'done') {
        return false; // останавливаем поллинг
      }
      return 5000; // каждые 5 секунд
    },
    staleTime: 0, // статус всегда должен быть свежим
  });

  // Автоматическое продолжение поиска, если мало результатов
  useEffect(() => {
    if (!searchId || !statusData || !rawHotels) return;

    const progress = Number(statusData.progress);
    const hotelsCount = Array.isArray(rawHotels) ? rawHotels.length : 0;

    // Если поиск ещё идёт и у нас мало отелей — продолжаем
    if (progress < 100 && hotelsCount < 50) {
      continueTourSearch(searchId).catch((err) => {
        console.error('Ошибка continueTourSearch:', err);
      });
    }
  }, [searchId, statusData, rawHotels?.length]);

  return {
    rawHotels,
    statusData,
    isLoading: isResultsLoading || isStatusLoading,
    error: resultsError || statusError,
  };
};