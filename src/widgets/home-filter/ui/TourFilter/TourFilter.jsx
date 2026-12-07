import React, { useState, useMemo, useEffect } from "react";
import FilterInput from "@/shared/ui/filter-input/";
import FilterNights from "@/shared/ui/filter-nights";
import DateRangePickerTwo from "@/shared/ui/DateRangePicker/DateRangePickerTwo.jsx";
import FilterTourists from "@/shared/ui/filter-tourists";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import { useNavigate } from "react-router-dom";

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
  const { filters, setFilter, setAllFilters, setSearch } =
    useToursFilterStore();
  const [dateRange, setDateRange] = useState({
    from: filters.dateFrom || "",
    to: filters.dateTo || "",
  });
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

  const canSearch =
    !!departureId &&
    !!countryId &&
    !!dateRange.from &&
    !!dateRange.to &&
    !!filters.nightsFrom &&
    !!filters.nightsTo &&
    !!filters.adults &&
    !isStartingSearch;

  // Определяем, какие обязательные поля незаполнены (для красной рамки)
  const invalidFields = {
    departureCity: !departureId,
    destinationCountry: !countryId,
    dateRange: !dateRange.from || !dateRange.to,
    nights: !filters.nightsFrom || !filters.nightsTo,
    adults: !filters.adults,
  };

  useEffect(() => {
    setFilter("dateFrom", dateRange.from);
    setFilter("dateTo", dateRange.to);
  }, [dateRange, setFilter]);

  const handleStartSearch = async () => {
    setSearchError("");
    setShowValidationErrors(true);

    if (
      invalidFields.departureCity ||
      invalidFields.destinationCountry ||
      invalidFields.dateRange ||
      invalidFields.nights ||
      invalidFields.adults
    ) {
      return;
    }

    setShowValidationErrors(false);
    console.log("work");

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
    if (dateRange.from) params.set("from", dateRange.from);
    if (dateRange.to) params.set("to", dateRange.to);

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

  return (
    <div className={styled.filter}>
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
