"use client";

import { useHomeFilterStore } from "../../model/store";
import React, { useState, useMemo } from "react";
import { useNavigate } from '@/shared/lib/router';
import FilterInput from "@/shared/ui/filter-input/";
import FilterNights from "@/shared/ui/filter-nights";
import DateRangePickerTwo from "@/shared/ui/DateRangePicker/DateRangePickerTwo.jsx";
import FilterTourists from "@/shared/ui/filter-tourists";
import {
  usePointsInRoutes,
  useCitiesDepartures,
} from "@/shared/api/hooks/useInfoflot";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";

import styled from "./Filter.module.css";

const POINTS_TYPE = "riverAsOnMainSite";

/** Вкладки типа круиза (значения для API type=). */
const CRUISE_TYPE_TABS = [
  { value: "riverAsOnMainSite", label: "Речные круизы по России" },
  { value: "riverForeignAsOnMainSite", label: "Речные круизы по миру" },
  { value: "seaAsOnMainSite", label: "Морские круизы" },
];

// Приоритет отображения городов отправления
const PRIORITY_CITIES = [
  "Казань",
  "Москва",
  "Самара",
  "Нижний Новгород",
  "Санкт-Петербург",
  "Пермь",
];

/** dd.mm.yyyy → yyyy-mm-dd для API и GET-параметров */
function dateToApi(str) {
  if (!str) return "";
  const [d, m, y] = String(str)
    .trim()
    .split(".")
    .map((x) => x.trim());
  if (!d || !m || !y) return "";
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

const CruiseFilter = () => {
  const navigate = useNavigate();
  const { cruise, actions } = useHomeFilterStore();
  const tourFilters = useToursFilterStore((s) => s.filters);
  const { data: citiesData, isLoading: citiesLoading } = useCitiesDepartures();
  const { data: pointsData, isLoading: pointsLoading } =
    usePointsInRoutes(POINTS_TYPE);

  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [cruiseType, setCruiseType] = useState("riverAsOnMainSite");
  const [nightsFrom, setNightsFrom] = useState(null);
  const [nightsTo, setNightsTo] = useState(null);

  /** Город отправления — cities-departures */
  const cityOptions = useMemo(() => {
    if (!citiesData?.data) return [];

    const getPriorityIndex = (label) => {
      if (!label) return Infinity;
      const name = String(label);

      for (let i = 0; i < PRIORITY_CITIES.length; i += 1) {
        if (name.includes(PRIORITY_CITIES[i])) {
          return i;
        }
      }

      return Infinity;
    };

    const options = citiesData.data.map((item) => ({
      value: item.id,
      label: item.name,
      name_en: item.name_en,
    }));

    return options.sort((a, b) => {
      const aPriority = getPriorityIndex(a.label);
      const bPriority = getPriorityIndex(b.label);

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      return a.label.localeCompare(b.label, "ru");
    });
  }, [citiesData?.data]);

  /** Город прибытия / направление — points-in-routes */
  const pointOptions = useMemo(() => {
    if (!pointsData?.data) return [];
    return pointsData.data.map((item) => ({
      value: item.id,
      label: item.name,
      countryName: item.countryName,
      countryCode: item.countryCode,
    }));
  }, [pointsData?.data]);

  const departureValue = useMemo(
    () =>
      cityOptions.find(
        (o) =>
          o.value === cruise.departure || o.value === Number(cruise.departure),
      ) ?? null,
    [cityOptions, cruise.departure],
  );
  const directionValue = useMemo(
    () =>
      pointOptions.find(
        (o) =>
          o.value === cruise.direction || o.value === Number(cruise.direction),
      ) ?? null,
    [pointOptions, cruise.direction],
  );

  /** Формирует GET-параметры и переходит на /cruises с применением фильтра */
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (cruiseType) params.set("type", cruiseType);
    if (cruise.departure != null && cruise.departure !== "")
      params.set("startCity", String(cruise.departure));
    if (cruise.direction != null && cruise.direction !== "")
      params.set("pointsInRoute", String(cruise.direction));
    const fromApi = dateToApi(dateRange.from);
    const toApi = dateToApi(dateRange.to);
    if (fromApi) params.set("dateStartFrom", fromApi);
    if (toApi) params.set("dateStartTo", toApi);
    if (nightsFrom != null) params.set("nightsMin", String(nightsFrom));
    if (nightsTo != null) params.set("nightsMax", String(nightsTo));
    const adults = tourFilters?.adults ?? 2;
    const childrenCount = Array.isArray(tourFilters?.children)
      ? tourFilters.children.length
      : 0;
    if (adults >= 1) params.set("adults", String(adults));
    params.set("children", String(childrenCount));
    const query = params.toString();
    navigate(`/cruises${query ? `?${query}` : ""}`);
  };

  return (
    <div data-tabs-item className="form-block-main__tabs-body">
      <div className={styled.filter__tabs}>
        {CRUISE_TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`${styled.tab} ${cruiseType === tab.value ? styled.active : ""} filter--select`}
            onClick={() => setCruiseType(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styled.filter__wrapper}>
        <FilterInput
          label="Отправление"
          options={cityOptions}
          value={departureValue}
          onChange={(opt) =>
            actions.updateCruise({ departure: opt?.value ?? "" })
          }
          dropdownTitle="Популярные города отправления"
          placeholder={citiesLoading ? "Загрузка..." : "Введите город"}
          isHome={true}
        />
        <FilterInput
          label="Направление"
          options={pointOptions}
          value={directionValue}
          onChange={(opt) =>
            actions.updateCruise({ direction: opt?.value ?? "" })
          }
          placeholder={pointsLoading ? "Загрузка..." : "Введите город"}
          isHome={true}
          dropdownTitle="Популярные города направления"
          renderOptionSuffix={(opt) =>
            opt?.countryName ? (
              <span className="option__country">, {opt.countryName}</span>
            ) : null
          }
        />
        <FilterNights
          home={true}
          valueFrom={nightsFrom}
          valueTo={nightsTo}
          onChange={(from, to) => {
            setNightsFrom(from ?? null);
            setNightsTo(to ?? null);
          }}
        />
        <div className={styled.filter__param}>
          <span className={styled.filter__param_label}>Даты отправления</span>
          <DateRangePickerTwo
            value={dateRange}
            onChange={setDateRange}
            placeholder="дд.мм.гггг – дд.мм.гггг"
            home={true}
            seasonFromApril
          />
        </div>
        <FilterTourists
          className={styled.filter__param}
          hasError={false}
          home={true}
        />
        <button
          type="button"
          className={styled.filter__button}
          onClick={handleSearch}
        >
          Найти
        </button>
      </div>
    </div>
  );
};

export default CruiseFilter;
