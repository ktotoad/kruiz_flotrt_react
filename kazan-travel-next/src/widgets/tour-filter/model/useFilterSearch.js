import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useMediaQuery } from "react-responsive";
import { useSearchParams } from "@/shared/lib/router";
import { useToursFilterStore, buildTourFilterValidation } from "./store";
import {
  useDepartures,
  useCountries,
  useRegions,
  useOperators,
  useHotelsInfinite,
} from "@/shared/api/hooks/useTourvisor";
import { startTourSearch } from "@/shared/api/tourvisorApi";

const toIsoDate = (ddmmyyyy) => {
  if (!ddmmyyyy) return "";
  const [dd, mm, yyyy] = String(ddmmyyyy).split(".");
  if (!dd || !mm || !yyyy) return "";
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
};

const hotelRatingToTourvisor = (value) => {
  if (!value || value === "any_rating") return 0;
  if (value === "3.0") return 2;
  if (value === "3.5") return 3;
  if (value === "4.0") return 4;
  if (value === "4.5") return 5;
  return 0;
};

export const useFilterSearch = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { filters, setFilter, setSearch, resetFilters, setDateRange } =
    useToursFilterStore();

  const dateRange = useMemo(
    () => ({
      from: filters.dateFrom || "",
      to: filters.dateTo || "",
    }),
    [filters.dateFrom, filters.dateTo],
  );

  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const [isStartingSearch, setIsStartingSearch] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [searchParams] = useSearchParams();

  const departureId = filters.departureCity?.value;
  const countryId = filters.destinationCountry?.value;
  const selectedRegionIds = Array.isArray(filters.regionIds)
    ? filters.regionIds
    : [];
  const selectedOperatorIds = Array.isArray(filters.operatorIds)
    ? filters.operatorIds
    : [];

  const { data: departuresData, isLoading: isLoadingDepartures } =
    useDepartures();
  const { data: countriesData, isLoading: isLoadingCountries } = useCountries(
    departureId,
    !!departureId,
  );
  const { data: regionsData, isLoading: isLoadingRegions } = useRegions(
    countryId,
    !!countryId,
  );
  const { data: operatorsData, isLoading: isLoadingOperators } = useOperators(
    departureId,
    countryId,
    !!departureId && !!countryId,
  );

  const selectedHotelTypesForHotels = useMemo(() => {
    const selected = Array.isArray(filters.hotelType) ? filters.hotelType : [];
    const ids = selected
      .filter((v) => v !== "any")
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n));
    return ids.length > 0 ? ids : undefined;
  }, [filters.hotelType]);

  const selectedHotelCategoryForHotels =
    typeof filters.hotelClass === "number" && filters.hotelClass > 0
      ? filters.hotelClass
      : undefined;

  const selectedHotelRatingForHotels = useMemo(() => {
    const value = filters.rating?.value;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }, [filters.rating?.value]);

  const [debouncedHotelSearch, setDebouncedHotelSearch] = useState(() =>
    (filters.hotelSearch || "").trim(),
  );
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedHotelSearch((filters.hotelSearch || "").trim());
    }, 350);
    return () => clearTimeout(t);
  }, [filters.hotelSearch]);

  const hotelsQueryOptions = useMemo(
    () => ({
      category: selectedHotelCategoryForHotels,
      types: selectedHotelTypesForHotels,
      rating: selectedHotelRatingForHotels,
      ...(debouncedHotelSearch ? { q: debouncedHotelSearch } : {}),
    }),
    [
      selectedHotelCategoryForHotels,
      selectedHotelTypesForHotels,
      selectedHotelRatingForHotels,
      debouncedHotelSearch,
    ],
  );

  const {
    data: hotelsInfiniteData,
    isPending: isLoadingHotels,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useHotelsInfinite(countryId, hotelsQueryOptions, !!countryId);

  const hotelsList = useMemo(() => {
    if (!hotelsInfiniteData?.pages?.length || !countryId) return [];
    const seen = new Set();
    const merged = [];
    for (const page of hotelsInfiniteData.pages) {
      const items = Array.isArray(page)
        ? page
        : page?.data || page?.hotels || [];
      if (!Array.isArray(items)) continue;
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        const id = item?.id ?? item?.hotelId ?? item?.value ?? null;
        if (id == null || seen.has(id)) continue;
        seen.add(id);
        const name =
          item?.name ||
          item?.label ||
          item?.title ||
          (id != null ? String(id) : `hotel-${idx}`);
        merged.push({
          id,
          name,
          category: item?.category,
          rating: item?.rating,
        });
      }
    }
    return merged;
  }, [hotelsInfiniteData, countryId]);

  const hotelSearchTerm = filters.hotelSearch || "";
  const filteredHotelsList = hotelsList;

  const handleHotelsScroll = useCallback(
    (e) => {
      const el = e.currentTarget;
      if (!hasNextPage || isFetchingNextPage) return;
      const nearBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      if (nearBottom) fetchNextPage();
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  );

  const selectedHotelIds = Array.isArray(filters.hotelIds)
    ? filters.hotelIds
    : [];

  const toggleHotelId = useCallback(
    (id) => {
      const n = Number(id);
      if (!Number.isFinite(n)) return;
      const next = selectedHotelIds.includes(n)
        ? selectedHotelIds.filter((x) => x !== n)
        : [...selectedHotelIds, n];
      setFilter("hotelIds", next);
    },
    [selectedHotelIds, setFilter],
  );

  const departureCities = useMemo(() => {
    if (!departuresData) return [];
    return Array.isArray(departuresData)
      ? departuresData.map((item) => ({
        value: item.id || item.departureId || item.value,
        label: item.name || item.label || item.title || String(item.id),
      }))
      : (departuresData.data || departuresData.departures || []).map(
        (item) => ({
          value: item.id || item.departureId || item.value,
          label: item.name || item.label || item.title || String(item.id),
        }),
      );
  }, [departuresData]);

  const destinationCountries = useMemo(() => {
    if (!countriesData || !departureId) return [];
    return Array.isArray(countriesData)
      ? countriesData.map((item) => ({
        value: item.id || item.countryId || item.value,
        label: item.name || item.label || item.title || String(item.id),
      }))
      : (countriesData.data || countriesData.countries || []).map((item) => ({
        value: item.id || item.countryId || item.value,
        label: item.name || item.label || item.title || String(item.id),
      }));
  }, [countriesData, departureId]);

  const tourFilterValidation = useMemo(
    () =>
      buildTourFilterValidation({
        departureId,
        countryId,
        dateFrom: filters.dateFrom || "",
        dateTo: filters.dateTo || "",
        nightsFrom: filters.nightsFrom,
        nightsTo: filters.nightsTo,
        adults: filters.adults,
      }),
    [
      departureId,
      countryId,
      filters.dateFrom,
      filters.dateTo,
      filters.nightsFrom,
      filters.nightsTo,
      filters.adults,
    ],
  );

  const { invalidFields, messages: filterToastMessages, hasAnyError } =
    tourFilterValidation;

  const canSearch = !hasAnyError && !isStartingSearch;

  useEffect(() => {
    if (!hasAnyError && showValidationErrors) {
      setShowValidationErrors(false);
    }
  }, [hasAnyError, showValidationErrors]);

  const handleStartSearch = async () => {
    setSearchError("");

    if (hasAnyError) {
      setShowValidationErrors(true);
      return false;
    }

    setShowValidationErrors(false);

    const currency = filters.budget?.currency === "rub" ? "RUB" : "CU";

    const payload = {
      departureId: Number(departureId),
      countryId: Number(countryId),
      dateFrom: toIsoDate(filters.dateFrom || ""),
      dateTo: toIsoDate(filters.dateTo || ""),
      nightsFrom: Number(filters.nightsFrom),
      nightsTo: Number(filters.nightsTo),
      adults: Number(filters.adults),
      childs: Array.isArray(filters.children)
        ? filters.children.map((n) => Number(n))
        : [],
      currency,
      onlyCharter: true,
    };

    if (filters.meal?.value && filters.meal.value !== "any_meal") {
      payload.meal = Number(filters.meal.value);
    }
    if (typeof filters.hotelClass === "number" && filters.hotelClass > 0) {
      payload.hotelCategory = filters.hotelClass;
    }
    if (
      Array.isArray(selectedHotelTypesForHotels) &&
      selectedHotelTypesForHotels.length > 0
    ) {
      payload.hotelTypes = selectedHotelTypesForHotels;
    }
    if (Array.isArray(filters.hotelIds) && filters.hotelIds.length > 0) {
      payload.hotelIds = filters.hotelIds
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n));
    }
    if (Array.isArray(filters.services) && filters.services.length > 0) {
      payload.hotelServices = filters.services
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n));
    }
    if (Array.isArray(selectedRegionIds) && selectedRegionIds.length > 0) {
      payload.regionIds = selectedRegionIds
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n));
    }
    if (Array.isArray(selectedOperatorIds) && selectedOperatorIds.length > 0) {
      payload.operatorIds = selectedOperatorIds
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n));
    }
    if (filters.rating?.value) {
      payload.hotelRating = hotelRatingToTourvisor(filters.rating.value);
    }
    if (filters.budget?.min != null)
      payload.priceFrom = Number(filters.budget.min);
    if (filters.budget?.max != null)
      payload.priceTo = Number(filters.budget.max);

    setIsStartingSearch(true);

    try {
      const result = await startTourSearch(payload);
      const searchId = result?.searchId;
      if (!searchId) {
        setSearchError("Не удалось получить searchId от API");
        return false;
      }
      setSearch({ id: searchId, startedAt: Date.now() });
      return true;
    } catch (e) {
      setSearchError(e?.message || "Ошибка запуска поиска");
      return false;
    } finally {
      setIsStartingSearch(false);
    }
  };

  const scrollToResults = () => {
    if (typeof window === "undefined") return;
    const topOffset = isMobile ? 112 : 164;
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        const resultsNode = document.getElementById("tours-results");
        if (!resultsNode) return;
        const targetTop =
          resultsNode.getBoundingClientRect().top + window.scrollY - topOffset;
        window.scrollTo({
          top: Math.max(targetTop, 0),
          behavior: "smooth",
        });
      }, 50);
    });
  };

  const handleStartSearchAndScroll = async () => {
    const ok = await handleStartSearch();
    if (ok) scrollToResults();
  };

  const handleStartSearchRef = useRef(handleStartSearch);
  handleStartSearchRef.current = handleStartSearch;

  useEffect(() => {
    const p = useToursFilterStore.persist;
    if (p.hasHydrated()) {
      setFiltersHydrated(true);
      return undefined;
    }
    return p.onFinishHydration(() => {
      setFiltersHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!filtersHydrated) return;

    const params = Object.fromEntries(searchParams.entries());
    const patch = {};

    if (params.depCityId && params.depCityName) {
      patch.departureCity = {
        value: params.depCityId,
        label: decodeURIComponent(params.depCityName),
      };
    }
    if (params.countryId && params.countryName) {
      patch.destinationCountry = {
        value: params.countryId,
        label: decodeURIComponent(params.countryName),
      };
    }
    if (params.from) {
      patch.dateFrom = params.from;
    }
    if (params.to) {
      patch.dateTo = params.to;
    }
    if (params.nightsFrom !== undefined && params.nightsFrom !== "") {
      patch.nightsFrom = Number(params.nightsFrom);
    }
    if (params.nightsTo !== undefined && params.nightsTo !== "") {
      patch.nightsTo = Number(params.nightsTo);
    }
    if (params.adults !== undefined && params.adults !== "") {
      patch.adults = Number(params.adults);
    }
    if (params.children !== undefined) {
      patch.children = params.children
        ? params.children
          .split(",")
          .map(Number)
          .filter((n) => !isNaN(n))
        : [];
    }

    if (Object.keys(patch).length === 0) return;

    const { filters: current, setAllFilters: merge } =
      useToursFilterStore.getState();
    merge({ ...current, ...patch });

    const merged = { ...current, ...patch };
    if (merged.dateFrom && merged.dateTo) {
      setTimeout(() => {
        void handleStartSearchRef.current?.();
      }, 0);
    }
  }, [searchParams, filtersHydrated]);

  useEffect(() => {
    if (!filtersHydrated) return;

    const params = Object.fromEntries(searchParams.entries());
    if (params.from && params.to) return;
    if (filters.dateFrom || filters.dateTo) return;

    const today = new Date();
    const todayStr = `${today.getDate().toString().padStart(2, "0")}.${(today.getMonth() + 1).toString().padStart(2, "0")}.${today.getFullYear()}`;
    const twoWeeksLater = new Date(today);
    twoWeeksLater.setDate(today.getDate() + 14);
    const twoWeeksStr = `${twoWeeksLater.getDate().toString().padStart(2, "0")}.${(twoWeeksLater.getMonth() + 1).toString().padStart(2, "0")}.${twoWeeksLater.getFullYear()}`;

    setDateRange({ from: todayStr, to: twoWeeksStr });
  }, [
    searchParams,
    filtersHydrated,
    filters.dateFrom,
    filters.dateTo,
    setDateRange,
  ]);

  const prevCountryIdRef = useRef(countryId);
  useEffect(() => {
    if (prevCountryIdRef.current !== countryId) {
      setFilter("hotelSearch", "");
      setFilter("hotelIds", []);
      setFilter("regionIds", []);
      setFilter("operatorIds", []);
      prevCountryIdRef.current = countryId;
    }
  }, [countryId, setFilter]);

  const prevDepartureIdRef = useRef(departureId);
  useEffect(() => {
    if (
      prevDepartureIdRef.current !== departureId &&
      departureId !== undefined
    ) {
      if (filters.destinationCountry) {
        setFilter("destinationCountry", null);
      }
      prevDepartureIdRef.current = departureId;
    } else if (departureId === null || departureId === undefined) {
      if (filters.destinationCountry) {
        setFilter("destinationCountry", null);
      }
      prevDepartureIdRef.current = departureId;
    }
  }, [departureId, filters.destinationCountry, setFilter]);

  useEffect(() => {
    if (
      !isLoadingDepartures &&
      departureCities.length > 0 &&
      !filters.departureCity
    ) {
      const kazanOption = departureCities.find(
        (opt) =>
          opt.label.toLowerCase().includes("казань") ||
          opt.label.toLowerCase() === "казань" ||
          opt.label.toLowerCase().includes("kazan"),
      );
      if (kazanOption) {
        setFilter("departureCity", kazanOption);
      }
    }
  }, [isLoadingDepartures]);

  useEffect(() => {
    if (
      !isLoadingCountries &&
      destinationCountries.length > 0 &&
      !filters.destinationCountry &&
      departureId
    ) {
      const turkeyOption = destinationCountries.find(
        (opt) =>
          opt.label.toLowerCase().includes("турция") ||
          opt.label.toLowerCase() === "турция" ||
          opt.label.toLowerCase().includes("turkey") ||
          opt.label.toLowerCase().includes("türkiye"),
      );
      if (turkeyOption) {
        setFilter("destinationCountry", turkeyOption);
      }
    }
  }, [isLoadingCountries]);

  const handleResetFilters = () => {
    resetFilters();
    const today = new Date();
    const fmt = (d) =>
      `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")}.${d.getFullYear()}`;
    const twoWeeks = new Date(today);
    twoWeeks.setDate(today.getDate() + 14);
    setDateRange({ from: fmt(today), to: fmt(twoWeeks) });
    setShowValidationErrors(false);
    setSearchError("");
  };

  return {
    isMobile,
    filters,
    setFilter,
    dateRange,
    setDateRange,
    isStartingSearch,
    searchError,
    showValidationErrors,
    departureCities,
    isLoadingDepartures,
    destinationCountries,
    isLoadingCountries,
    departureId,
    countryId,
    regionsData,
    isLoadingRegions,
    operatorsData,
    isLoadingOperators,
    selectedRegionIds,
    selectedOperatorIds,
    hotelSearchTerm,
    filteredHotelsList,
    isLoadingHotels,
    isFetchingNextPage,
    selectedHotelIds,
    toggleHotelId,
    handleHotelsScroll,
    canSearch,
    invalidFields,
    handleStartSearch,
    handleStartSearchAndScroll,
    handleResetFilters,
    filterToastMessages,
    filterToastOpen: showValidationErrors && filterToastMessages.length > 0,
  };
};
