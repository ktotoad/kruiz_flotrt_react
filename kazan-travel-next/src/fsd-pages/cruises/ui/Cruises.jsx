"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from '@/shared/lib/router';
import Filter from "@/widgets/cruises-filter";
import CruiseCard from "@/entities/cruise-card/";
// import { CruisesToursTabs } from "@/shared/ui/cruises-tours-tabs/CruisesToursTabs";
import Loader from '@/widgets/loader'
import { fetchCruises } from "@/shared/api/infoflotApi";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import styled from "./Cruises.module.css";

/** dd.mm.yyyy → yyyy-mm-dd */
function dateToApi(str) {
  if (!str) return "";
  const [d, m, y] = str.split(".").map((x) => x.trim());
  if (!d || !m || !y) return "";
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

/** yyyy-mm-dd → dd.mm.yyyy для отображения из GET */
function dateFromApi(str) {
  if (!str) return "";
  const parts = String(str).trim().split("-");
  if (parts.length !== 3) return "";
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

const Cruises = ({ showResults = true }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setFilter = useToursFilterStore((s) => s.setFilter);

  const [departure, setDeparture] = useState(null);
  const [direction, setDirection] = useState(null);
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [nightsFrom, setNightsFrom] = useState(null);
  const [nightsTo, setNightsTo] = useState(null);
  const [cruiseType, setCruiseType] = useState("riverAsOnMainSite");
  const [currency, setCurrency] = useState(1);
  const [sort, setSort] = useState("date-asc");
  const [minPriceFrom, setMinPriceFrom] = useState(null);
  const [maxPriceTo, setMaxPriceTo] = useState(null);

  const [cruises, setCruises] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  /** Применяет фильтр по текущему состоянию (вызов API). */
  /** Выполняет запрос к API с переданным объектом параметров (для поиска по GET при переходе с главной). */
  const runSearchWithParams = useCallback(async (params) => {
    setSearchError("");
    setLoading(true);
    try {
      const res = await fetchCruises(params);
      setCruises(res.data || []);
      const total = res.pagination?.records?.total ?? (res.data?.length ?? 0);
      setTotalCount(total);
    } catch (e) {
      setSearchError(e.message || "Ошибка загрузки");
      setCruises([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(async () => {
    const params = {
      limit: 20,
      page: 1,
      type: cruiseType,
      sort,
      currency,
    };
    if (departure != null && departure !== "") params.startCity = departure;
    if (direction != null && direction !== "") params.pointsInRoute = direction;
    if (nightsFrom != null) params.nightsMin = nightsFrom;
    if (nightsTo != null) params.nightsMax = nightsTo;
    if (minPriceFrom != null) params.minPriceFrom = minPriceFrom;
    if (maxPriceTo != null) params.maxPriceTo = maxPriceTo;
    const fromApi = dateToApi(dateRange.from);
    const toApi = dateToApi(dateRange.to);
    if (fromApi) params.dateStartFrom = fromApi;
    if (toApi) params.dateStartTo = toApi;

    if (!showResults) {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (key === "limit" || key === "page") return;
        if (value != null && value !== "") qs.set(key, String(value));
      });
      const tourists = useToursFilterStore.getState().filters;
      const adults = tourists?.adults ?? 2;
      const childrenCount = Array.isArray(tourists?.children) ? tourists.children.length : 0;
      if (adults >= 1) qs.set("adults", String(adults));
      qs.set("children", String(childrenCount));
      const query = qs.toString();
      navigate(`/cruises${query ? `?${query}` : ""}`);
      return;
    }

    await runSearchWithParams(params);
  }, [departure, direction, dateRange, nightsFrom, nightsTo, cruiseType, currency, sort, minPriceFrom, maxPriceTo, runSearchWithParams, showResults, navigate]);

  /** При загрузке страницы с GET-параметрами (переход с главной) — подставляем их в фильтр и сразу запускаем поиск. */
  useEffect(() => {
    if (!showResults) return;
    const params = Object.fromEntries(searchParams.entries());
    if (Object.keys(params).length === 0) return;

    if (params.startCity != null && params.startCity !== "")
      setDeparture(params.startCity);
    if (params.pointsInRoute != null && params.pointsInRoute !== "")
      setDirection(params.pointsInRoute);
    if (params.dateStartFrom || params.dateStartTo) {
      setDateRange({
        from: dateFromApi(params.dateStartFrom),
        to: dateFromApi(params.dateStartTo),
      });
    }
    if (params.nightsMin != null && params.nightsMin !== "")
      setNightsFrom(Number(params.nightsMin));
    if (params.nightsMax != null && params.nightsMax !== "")
      setNightsTo(Number(params.nightsMax));
    const validCruiseTypes = ["riverAsOnMainSite", "riverForeignAsOnMainSite", "seaAsOnMainSite"];
    const typeFromUrl = params.type === "river" ? "riverAsOnMainSite" : params.type === "sea" ? "seaAsOnMainSite" : params.type;
    if (typeFromUrl && validCruiseTypes.includes(typeFromUrl)) setCruiseType(typeFromUrl);
    if (params.currency != null && params.currency !== "")
      setCurrency(Number(params.currency));
    if (params.sort) setSort(params.sort);
    if (params.minPriceFrom != null && params.minPriceFrom !== "")
      setMinPriceFrom(Number(params.minPriceFrom));
    if (params.maxPriceTo != null && params.maxPriceTo !== "")
      setMaxPriceTo(Number(params.maxPriceTo));

    if (params.adults !== undefined && params.adults !== "") {
      const a = Number(params.adults);
      if (Number.isFinite(a) && a >= 1) setFilter("adults", Math.floor(a));
    }
    if (params.children !== undefined && params.children !== "") {
      const c = Number(params.children);
      if (Number.isFinite(c) && c >= 0) {
        const n = Math.min(Math.floor(c), 3);
        setFilter(
          "children",
          n > 0 ? Array.from({ length: n }, () => 8) : [],
        );
      }
    }

    const apiParams = {
      limit: 20,
      page: 1,
      type: params.type === "river" ? "riverAsOnMainSite" : params.type === "sea" ? "seaAsOnMainSite" : (params.type || "riverAsOnMainSite"),
      sort: params.sort || "date-asc",
      currency: params.currency ? Number(params.currency) : 1,
    };
    if (params.startCity) apiParams.startCity = params.startCity;
    if (params.pointsInRoute) apiParams.pointsInRoute = params.pointsInRoute;
    if (params.dateStartFrom) apiParams.dateStartFrom = params.dateStartFrom;
    if (params.dateStartTo) apiParams.dateStartTo = params.dateStartTo;
    if (params.nightsMin !== undefined && params.nightsMin !== "")
      apiParams.nightsMin = Number(params.nightsMin);
    if (params.nightsMax !== undefined && params.nightsMax !== "")
      apiParams.nightsMax = Number(params.nightsMax);
    if (params.minPriceFrom !== undefined && params.minPriceFrom !== "")
      apiParams.minPriceFrom = Number(params.minPriceFrom);
    if (params.maxPriceTo !== undefined && params.maxPriceTo !== "")
      apiParams.maxPriceTo = Number(params.maxPriceTo);

    runSearchWithParams(apiParams);
  }, [searchParams, runSearchWithParams, showResults]);

  return (
    <div className="cruises container">
      {/* Таб «Круизы» скрыт: в каталоге остались только круизы. */}
      {/* <CruisesToursTabs /> */}
      <Filter
        departure={departure}
        setDeparture={setDeparture}
        direction={direction}
        setDirection={setDirection}
        dateRange={dateRange}
        setDateRange={setDateRange}
        nightsFrom={nightsFrom}
        nightsTo={nightsTo}
        onNightsChange={(from, to) => {
          setNightsFrom(from);
          setNightsTo(to);
        }}
        onSearch={handleSearch}
        totalCount={totalCount}
        cruiseType={cruiseType}
        onCruiseTypeChange={setCruiseType}
        currency={currency}
        onCurrencyChange={setCurrency}
        sort={sort}
        onSortChange={setSort}
        minPriceFrom={minPriceFrom}
        maxPriceTo={maxPriceTo}
        onPriceChange={(from, to) => {
          setMinPriceFrom(from ?? null);
          setMaxPriceTo(to ?? null);
        }}
      />
      {showResults && (
      <div
        id="cruises-results"
        className={`${styled.results} ${loading ? styled.results_loading : ""}`}
      >
        {searchError && (
          <p className={styled.error}>{searchError}</p>
        )}
        {loading && <Loader/>}
        {!loading && (
          <ul className={styled.list}>
            {cruises.map((cruise) => (
              <CruiseCard key={cruise.id} cruise={cruise} />
            ))}
          </ul>
        )}
        {!loading && !searchError && cruises.length === 0 && totalCount === 0 && (
          <div className={styled.empty}>
            <p className={styled.emptyTitle}>Ничего не найдено</p>
            <p className={styled.emptySub}>Задайте параметры и нажмите «Найти»</p>
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export default Cruises;
