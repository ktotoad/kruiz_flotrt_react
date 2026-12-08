"use client";

import React, { useState, useMemo, useEffect } from "react";
import FilterInput from "@/shared/ui/filter-input/";
import FilterNights from "@/shared/ui/filter-nights";
import DateRangePickerTwo from "@/shared/ui/DateRangePicker/DateRangePickerTwo.jsx";
import FilterTourists from "@/shared/ui/filter-tourists";
import {
  useToursFilterStore,
  buildTourFilterValidation,
} from "@/widgets/tour-filter/model/store";
import { TourFilterToast } from "@/widgets/toast";
import { useNavigate } from '@/shared/lib/router';

import {
  useDepartures,
  useCountries,
  useRegions,
  useOperators,
  useHotels,
} from "@/shared/api/hooks/useTourvisor";
import { startTourSearch } from "@/shared/api/tourvisorApi";

import styled from "./Filter.module.css";

const TourFilter = () => {
  const { filters, setFilter, setDateRange } = useToursFilterStore();

  const dateRange = useMemo(
    () => ({
      from: filters.dateFrom || "",
      to: filters.dateTo || "",
    }),
    [filters.dateFrom, filters.dateTo],
  );
  const [isStartingSearch, setIsStartingSearch] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const navigate = useNavigate();

  // Получаем города вылета из API
  const { data: departuresData, isLoading: isLoadingDepartures } =
    useDepartures();

  // Получаем страны только если выбран город вылета
  const departureId = filters.departureCity?.value;
  const countryId = filters.destinationCountry?.value;
  const selectedRegionIds = Array.isArray(filters.regionIds)
    ? filters.regionIds
    : [];
  const selectedOperatorIds = Array.isArray(filters.operatorIds)
    ? filters.operatorIds
    : [];
  const { data: countriesData, isLoading: isLoadingCountries } = useCountries(
    departureId,
    !!departureId,
  );

  // Преобразуем данные городов вылета в формат для FilterInput
  const departureCities = useMemo(() => {
    if (!departuresData) return [];
    // Предполагаем, что API возвращает массив объектов с полями id и name (или аналогичными)
    // Нужно адаптировать под реальную структуру ответа API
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

  // Преобразуем данные стран в формат для FilterInput
  const destinationCountries = useMemo(() => {
    if (!countriesData || !departureId) return [];
    // Предполагаем, что API возвращает массив объектов с полями id и name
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

  const toIsoDate = (ddmmyyyy) => {
    if (!ddmmyyyy) return "";
    const [dd, mm, yyyy] = String(ddmmyyyy).split(".");
    if (!dd || !mm || !yyyy) return "";
    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  };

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
      return;
    }

    setShowValidationErrors(false);

    const params = new URLSearchParams();

    // Город вылета
    if (filters.departureCity) {
      params.set("depCityId", filters.departureCity.value);
      params.set("depCityName", filters.departureCity.label);
    }

    // Страна
    if (filters.destinationCountry) {
      params.set("countryId", filters.destinationCountry.value);
      params.set("countryName", filters.destinationCountry.label);
    }

    // Даты
    if (filters.dateFrom) params.set("from", filters.dateFrom);
    if (filters.dateTo) params.set("to", filters.dateTo);

    // Ночи
    if (filters.nightsFrom)
      params.set("nightsFrom", String(filters.nightsFrom));
    if (filters.nightsTo) params.set("nightsTo", String(filters.nightsTo));

    // Взрослые
    if (filters.adults) params.set("adults", String(filters.adults));

    // Дети (если есть)
    if (filters.children?.length) {
      params.set("children", filters.children.join(","));
    }

    // Переход
    navigate(`/tours?${params.toString()}`);
  };

  // Дефолты: Казань и Турция — только в useEffect, чтобы не вызывать setState во время рендера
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

  const filterToastOpen =
    showValidationErrors && filterToastMessages.length > 0;

  return (
    <div className={styled.filter}>
      <TourFilterToast open={filterToastOpen} messages={filterToastMessages} />
      <div className={styled.filter__wrapper}>
        <FilterInput
          label="Город вылета"
          options={departureCities}
          value={filters.departureCity}
          onChange={(selected) => setFilter("departureCity", selected)}
          placeholder={isLoadingDepartures ? "Загрузка..." : "Введите город"}
          hasError={showValidationErrors && invalidFields.departureCity}
          dropdownTitle="Популярные города вылета"
          isHome={true}
          renderOptionSuffix={() => (
            <span className="option__country">, Россия</span>
          )}
        />
        <FilterInput
          label="Страна"
          options={destinationCountries}
          value={filters.destinationCountry}
          onChange={(selected) => setFilter("destinationCountry", selected)}
          placeholder={isLoadingCountries ? "Загрузка..." : "Введите страну"}
          disabled={!departureId}
          hasError={showValidationErrors && invalidFields.destinationCountry}
          dropdownTitle="Популярные направления"
          isHome={true}
        />
        <div
          className={styled.filter__param}
          style={
            showValidationErrors && invalidFields.dateRange
              ? { border: "1px solid red" }
              : {}
          }
        >
          <span className={styled.filter__param_label}>Даты вылета</span>
          <DateRangePickerTwo
            value={dateRange}
            onChange={setDateRange}
            placeholder="дд.мм.гггг – дд.мм.гггг"
            home={true}
          />
        </div>
        <FilterNights
          valueFrom={filters.nightsFrom ?? null}
          valueTo={filters.nightsTo ?? null}
          onChange={(from, to) => {
            setFilter("nightsFrom", from);
            setFilter("nightsTo", to);
          }}
          hasError={showValidationErrors && invalidFields.nights}
          home={true}
        />

        <FilterTourists
          hasError={showValidationErrors && invalidFields.adults}
          home={true}
        ></FilterTourists>
        <button
          type="button"
          onClick={handleStartSearch}
          className={styled.filter__button}
        >
          Найти
        </button>
      </div>
    </div>
  );
};

export default TourFilter;
