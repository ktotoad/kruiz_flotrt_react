"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCruises } from "@/shared/api/infoflotApi";

const DEFAULT_LIMIT = 20;

const DEFAULT_PARAMS = {
  page: 1,
  type: "riverAsOnMainSite",
  sort: "date-asc",
  currency: 1,
};

/**
 * Дефолтный запрос круизов для секции «Лучшие речные и морские круизы»
 * на главной. Кешируется в React Query, поэтому при возврате на главную
 * данные подтягиваются мгновенно из кеша.
 */
export const useDefaultHotCruises = ({ limit = DEFAULT_LIMIT } = {}) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["hotCruises", "default", limit],
    queryFn: async () => {
      const res = await fetchCruises({ ...DEFAULT_PARAMS, limit });
      const list = Array.isArray(res?.data) ? res.data : [];
      return list;
    },
    staleTime: 30 * 60 * 1000, // 30 минут
    gcTime: 60 * 60 * 1000, // 1 час в кеше
    retry: 1,
  });

  return {
    cruises: data || [],
    isLoading,
    error: error || null,
  };
};
