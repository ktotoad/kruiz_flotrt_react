"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useDepartures,
  useCountries,
} from "@/shared/api/hooks/useTourvisor";
import { useTourSearchResults } from "@/shared/api/hooks/useTourSearch";
import { startTourSearch } from "@/shared/api/tourvisorApi";
import {
  formatShortRuDate,
  currencySymbol,
  operatorLogoByName,
} from "@/widgets/tour-cards/model/utils";

const DEFAULT_LIMIT = 20;

/** YYYY-MM-DD от текущей даты */
const toIsoOffset = (daysOffset) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
};

const findOption = (list, needles) => {
  if (!Array.isArray(list)) return null;
  const norm = (s) => String(s || "").toLowerCase();
  for (const item of list) {
    const label = norm(item?.name || item?.label || item?.title);
    if (needles.some((n) => label.includes(n))) return item;
  }
  return null;
};

const optionId = (item) =>
  item?.id ?? item?.departureId ?? item?.countryId ?? item?.value ?? null;

/**
 * Маппинг отеля Tourvisor в структуру тура, которую ждёт `entities/tour-card`
 * (и компактная карточка). Структура должна совпадать с тем, что строит
 * `widgets/tour-cards/ui/Cards.jsx`, иначе после добавления в избранное
 * полноразмерная карточка падает.
 */
const mapHotelToTour = (hotel, idx) => {
  const region = hotel?.region?.name;
  const subRegion = hotel?.subRegion?.name;
  const location = [subRegion, region].filter(Boolean).join(", ");
  const seaDistance =
    hotel?.seaDistance != null ? `${hotel.seaDistance} м до моря` : "";

  const images =
    Array.isArray(hotel?.images) && hotel.images.length > 0
      ? hotel.images.filter(Boolean)
      : hotel?.picturelink
        ? [hotel.picturelink]
        : [];

  const hotelPrice = Number(hotel?.price);
  const minTourPrice = Array.isArray(hotel?.tours)
    ? hotel.tours.reduce((min, t) => {
        const p = Number(t?.price);
        if (!Number.isFinite(p)) return min;
        return min == null ? p : Math.min(min, p);
      }, null)
    : null;

  const tickets = (Array.isArray(hotel?.tours) ? hotel.tours : []).map((t) => {
    const operatorName =
      t?.operator?.russianName ||
      t?.operator?.name ||
      t?.operator?.fullName ||
      "";
    const operatorLogo = operatorLogoByName(operatorName);
    const isCharter = !!t?.isCharter;
    const cur = currencySymbol(t?.currency || hotel?.currency);
    const adults = Number(t?.adults);
    const childsCount = Number(t?.childs);
    const fuelCharge = Number(t?.fuelCharge);
    const flightNights = Number(t?.flightNights);
    const hotelPlace = Number(t?.hotelPlace);
    const flightPlace = Number(t?.flightPlace);
    const isPromo = !!t?.isPromo;

    return {
      tourId: t?.id,
      operatorLogo,
      operatorName: operatorName || "Оператор",
      outboundFlight: {
        label: isCharter ? "Вылет · Чартер" : "Вылет",
        airlineLogo: "/assets/img/tours/airline-placeholder.svg",
        airlineName: "Авиарейс",
        code: t?.name ? String(t.name) : "",
      },
      returnFlight: {
        label: isCharter ? "Обратно · Чартер" : "Обратно",
        airlineLogo: "/assets/img/tours/airline-placeholder.svg",
        airlineName: "Авиарейс",
        code: "",
      },
      nights: t?.nights != null ? `${t.nights} ночей` : "",
      date: formatShortRuDate(t?.date),
      meal: t?.meal?.russianName ? `Номер · ${t.meal.russianName}` : "Номер",
      roomName: t?.roomType || "",
      placement: t?.placement || "",
      adults: Number.isFinite(adults) ? adults : null,
      childs: Number.isFinite(childsCount) ? childsCount : null,
      flightNights: Number.isFinite(flightNights) ? flightNights : null,
      fuelCharge: Number.isFinite(fuelCharge) ? fuelCharge : null,
      hotelPlace: Number.isFinite(hotelPlace) ? hotelPlace : null,
      flightPlace: Number.isFinite(flightPlace) ? flightPlace : null,
      isPromo,
      price: Number(t?.price) || 0,
      currency: cur,
    };
  });

  const lat = Number(hotel?.common?.latitude ?? hotel?.latitude);
  const lon = Number(hotel?.common?.longitude ?? hotel?.longitude);

  return {
    id: hotel?.id ?? hotel?.hotelId ?? `hot-${idx}`,
    title: hotel?.name || "Отель",
    hotelName: hotel?.name || "Отель",
    location,
    distanceToSea: seaDistance,
    rating: hotel?.category ?? 0,
    likeRating: hotel?.rating ?? 0,
    reviewsCount: 0,
    description: hotel?.hotelDescription || "",
    images,
    latitude: Number.isFinite(lat) ? lat : undefined,
    longitude: Number.isFinite(lon) ? lon : undefined,
    coordinates:
      Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : undefined,
    price: Number.isFinite(hotelPrice)
      ? hotelPrice
      : Number(minTourPrice) || 0,
    tickets,
  };
};

/**
 * Дефолтный поиск туров (Казань → Турция, ближайшие 2 недели) для секции
 * «Горящие туры зарубеж» на главной.
 *
 * Использует React Query на каждом шаге, поэтому при возврате на главную
 * результаты подтягиваются из кеша (а не запускают новый поиск).
 */
export const useDefaultHotTours = ({ limit = DEFAULT_LIMIT } = {}) => {
  const { data: departuresData, isLoading: depLoading } = useDepartures();

  const kazan = useMemo(() => {
    const list = Array.isArray(departuresData)
      ? departuresData
      : departuresData?.data || departuresData?.departures || [];
    return findOption(list, ["казан", "kazan"]);
  }, [departuresData]);

  const departureId = optionId(kazan);

  const { data: countriesData, isLoading: countriesLoading } = useCountries(
    departureId,
    !!departureId,
  );

  const turkey = useMemo(() => {
    const list = Array.isArray(countriesData)
      ? countriesData
      : countriesData?.data || countriesData?.countries || [];
    return findOption(list, ["турция", "türkiye", "turkey"]);
  }, [countriesData]);

  const countryId = optionId(turkey);

  // searchId кешируется по departureId + countryId, чтобы один и тот же
  // поиск не стартовал заново при каждом возврате на главную.
  const searchEnabled = !!departureId && !!countryId;
  const {
    data: searchId,
    isLoading: searchStarting,
    error: startError,
  } = useQuery({
    queryKey: ["hotTours", "search", departureId, countryId],
    queryFn: async () => {
      // У Tourvisor диапазон дат вылета не больше 21 дня (см. tourFilterConstraints).
      const payload = {
        departureId: Number(departureId),
        countryId: Number(countryId),
        dateFrom: toIsoOffset(7),
        dateTo: toIsoOffset(21),
        nightsFrom: 7,
        nightsTo: 14,
        adults: 2,
        childs: [],
        currency: "RUB",
        onlyCharter: true,
      };
      const result = await startTourSearch(payload);
      return result?.searchId || null;
    },
    enabled: searchEnabled,
    staleTime: 30 * 60 * 1000, // 30 минут — переиспользуем тот же searchId
    gcTime: 60 * 60 * 1000, // 1 час в кеше
    retry: 1,
  });

  const {
    rawHotels,
    isLoading: resultsLoading,
    error: resultsError,
  } = useTourSearchResults(searchId);

  const tours = useMemo(() => {
    if (!Array.isArray(rawHotels)) return [];
    return rawHotels.slice(0, limit).map(mapHotelToTour);
  }, [rawHotels, limit]);

  const isLoading =
    depLoading ||
    countriesLoading ||
    searchStarting ||
    (resultsLoading && tours.length === 0);

  const error = startError || resultsError || null;

  return { tours, isLoading, error };
};
