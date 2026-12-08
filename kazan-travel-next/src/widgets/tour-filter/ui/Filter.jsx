"use client";

import React, { useState } from "react";
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import "./Filter.css";
import TourModeTabs from "./TourModeTabs";
import MainInputs from "./MainInputs";
import HotelFiltersRow from "./HotelFiltersRow";
import ResortsList from "./ResortsList";
import HotelSearch from "./HotelSearch";
import OperatorsList from "./OperatorsList";
import FilterSelect from "@/shared/ui/filter-select";
import BudgetDropdown from "@/shared/ui/filter-select/ui/budget-dropdown/BudgetDropdown.jsx";
import { useFilterSearch } from "../model/useFilterSearch";
import { TourFilterToast } from "@/widgets/toast";

const SettingsIcon = () => (
  <svg
    viewBox="0 0 20 20"
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    width="20.000000"
    height="20.000000"
    fill="none"
  >
    <rect
      width="20.000000"
      height="20.000000"
      x="0.000000"
      y="0.000000"
      fill="rgb(255,255,255)"
      fillOpacity="0"
    />
    <g>
      <g>
        <path d="M18.3335 5.41699L13.3335 5.41699" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path d="M4.99984 5.41699L1.6665 5.41699" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path d="M8.33317 8.33333C6.72234 8.33333 5.4165 7.0275 5.4165 5.41667C5.4165 3.80584 6.72234 2.5 8.33317 2.5C9.944 2.5 11.2498 3.80584 11.2498 5.41667C11.2498 7.0275 9.944 8.33333 8.33317 8.33333Z" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path d="M18.3333 14.583L15 14.583" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path d="M6.6665 14.583L1.6665 14.583" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path d="M11.6667 17.5003C10.0558 17.5003 8.75 16.1945 8.75 14.5837C8.75 12.9728 10.0558 11.667 11.6667 11.667C13.2775 11.667 14.5833 12.9728 14.5833 14.5837C14.5833 16.1945 13.2775 17.5003 11.6667 17.5003Z" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
        <path opacity="0" />
      </g>
    </g>
  </svg>
);

const Filter = () => {
  const {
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
    handleStartSearchAndScroll,
    handleResetFilters,
    filterToastMessages,
    filterToastOpen,
  } = useFilterSearch();

  const [isOpen, setIsOpen] = useState(false);

  const mainInputsProps = {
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
  };

  const checkboxesContent = (
    <>
      <ResortsList
        regionsData={regionsData}
        isLoadingRegions={isLoadingRegions}
        countryId={countryId}
        selectedRegionIds={selectedRegionIds}
        setFilter={setFilter}
      />
      <HotelSearch
        countryId={countryId}
        hotelSearchTerm={hotelSearchTerm}
        setFilter={setFilter}
        filteredHotelsList={filteredHotelsList}
        isLoadingHotels={isLoadingHotels}
        selectedHotelIds={selectedHotelIds}
        toggleHotelId={toggleHotelId}
        handleHotelsScroll={handleHotelsScroll}
        isFetchingNextPage={isFetchingNextPage}
      />
      <OperatorsList
        operatorsData={operatorsData}
        isLoadingOperators={isLoadingOperators}
        departureId={departureId}
        countryId={countryId}
        selectedOperatorIds={selectedOperatorIds}
        setFilter={setFilter}
      />
    </>
  );

  const budgetSelect = (
    <FilterSelect
      label="Бюджет"
      selectedText={
        filters.budget?.min || filters.budget?.max
          ? `${filters.budget.min || 0} – ${filters.budget.max || "∞"} ${filters.budget?.currency === "rub" ? "₽" : "$/€"}`
          : "Бюджет"
      }
      dropdownClassName="budget__dropdown"
    >
      <BudgetDropdown />
    </FilterSelect>
  );

  const searchButton = (
    <div className="filter__item--submit">
      <button
        type="button"
        className="filter__submit-btn"
        onClick={handleStartSearchAndScroll}
        disabled={isStartingSearch}
        title={!canSearch ? "Заполните обязательные параметры" : ""}
      >
        {isStartingSearch ? "Поиск..." : "Найти туры"}
      </button>
      {searchError &&
        !invalidFields.departureCity &&
        !invalidFields.destinationCountry &&
        !invalidFields.dateRange &&
        !invalidFields.nights &&
        !invalidFields.adults ? (
        <p style={{ marginTop: 8, color: "#e03a3a", fontSize: 12 }}>
          {searchError}
        </p>
      ) : null}
    </div>
  );

  const toast = (
    <TourFilterToast open={filterToastOpen} messages={filterToastMessages} />
  );

  if (isMobile) {
    return (
      <>
      <section className="filter">
        <div className="filter__container container">
          <div className="filter__wrapper">
            <div className="filter__head">
              <TourModeTabs />
            </div>
            <div className="filter__body">
              <div className="filter__row filter__row--bottom">
                <MobileDropdown
                  dropdownFilter={true}
                  title="Все фильтры"
                  isOpen={isOpen}
                  onClose={() => setIsOpen(false)}
                  fillContentHeight
                >
                  <div className="filter__mobile-sheet-body">
                    <div className="filter__mobile-scroll">
                      <div className="filter__head_mobile">
                        <TourModeTabs />
                        <MainInputs {...mainInputsProps} />
                      </div>
                      <div className="filter__body filter__body--mobile-sheet">
                        <div className="filter__row">
                          <HotelFiltersRow />
                          {budgetSelect}
                        </div>
                        <div className="filter__row filter__row--bottom">
                          {checkboxesContent}
                        </div>
                      </div>
                    </div>
                    <div className="filter__mobile-actions">
                      <button
                        type="button"
                        className="filter__mobile-reset-btn"
                        onClick={handleResetFilters}
                      >
                        Сбросить
                      </button>
                      <button
                        type="button"
                        className="filter__submit-btn filter__submit-btn--mobile"
                        onClick={() => {
                          handleStartSearchAndScroll();
                          setIsOpen(false);
                        }}
                      >
                        Применить
                      </button>
                    </div>
                  </div>
                </MobileDropdown>
                <div className="filter__item--budget">
                  <div className="filter__btn--wrapper">
                    <button
                      className="filter__more-btn"
                      onClick={() => setIsOpen(!isOpen)}
                    >
                      Все фильтры
                      <SettingsIcon />
                    </button>
                  </div>
                  {/* {searchButton} */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {toast}
      </>
    );
  }

  return (
    <>
    <section className="filter">
      <div className="filter__container container">
        <div className="filter__wrapper">
          <div className="filter__head">
            <TourModeTabs />
            <MainInputs {...mainInputsProps} />
          </div>
          <div className="filter__body">
            <div className="filter__row">
              <HotelFiltersRow />
            </div>
            <div className="filter__row filter__row--bottom">
              {checkboxesContent}
              <div className="filter__item--budget">
                <div className="filter__btn--wrapper">
                  {budgetSelect}
                </div>
                {searchButton}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    {toast}
    </>
  );
};

export default Filter;
