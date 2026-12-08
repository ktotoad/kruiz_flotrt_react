"use client";

import React from "react";
import FilterInput from "@/shared/ui/filter-input/";
import FilterNights from "@/shared/ui/filter-nights";
import DateRangePickerTwo from "@/shared/ui/DateRangePicker/DateRangePickerTwo.jsx";
import FilterTourists from "@/shared/ui/filter-tourists";

const MainInputs = ({
  departureCities,
  isLoadingDepartures,
  destinationCountries,
  isLoadingCountries,
  filters,
  setFilter,
  dateRange,
  setDateRange,
  showValidationErrors,
  invalidFields,
  departureId,
}) => (
  <>
    <FilterInput
      label="Город вылета"
      options={departureCities}
      value={filters.departureCity}
      onChange={(selected) => setFilter("departureCity", selected)}
      placeholder={isLoadingDepartures ? "Загрузка..." : "Введите город"}
      hasError={showValidationErrors && invalidFields.departureCity}
      dropdownTitle="Популярные города вылета"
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
    />

    <div
      className="filter__param"
      style={
        showValidationErrors && invalidFields.dateRange
          ? { border: "1px solid red" }
          : {}
      }
    >
      <span className="filter__param-label">Даты вылета</span>
      <DateRangePickerTwo
        value={dateRange}
        onChange={setDateRange}
        placeholder="дд.мм.гггг – дд.мм.гггг"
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
    />

    <FilterTourists
      hasError={showValidationErrors && invalidFields.adults}
    />
  </>
);

export default MainInputs;
