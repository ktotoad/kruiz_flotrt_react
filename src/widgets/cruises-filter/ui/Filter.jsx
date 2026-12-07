import React, { useState, useMemo } from "react";
import { useMediaQuery } from 'react-responsive'
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import FilterInput from "@/shared/ui/filter-input/";
import FilterNights from "@/shared/ui/filter-nights";
import DateRangePickerTwo from "@/shared/ui/DateRangePicker/DateRangePickerTwo.jsx";
import FilterTourists from "@/shared/ui/filter-tourists";
import FilterSelect from "@/shared/ui/filter-select";
import { usePointsInRoutes, useCitiesDepartures } from "@/shared/api/hooks/useInfoflot";
import sortStyles from "@/shared/ui/filter-select/ui/sort-dropdown/SortDropdown.module.css";

import styled from "./Filter.module.css";

const POINTS_TYPE = "riverAsOnMainSite";

/** Приоритет отображения городов отправления */
const PRIORITY_CITIES = [
  "Казань",
  "Москва",
  "Самара",
  "Нижний Новгород",
  "Санкт-Петербург",
  "Пермь",
];

/** Вкладки типа круиза (значения для API type=). */
const CRUISE_TYPE_TABS = [
  { value: "riverAsOnMainSite", label: "Речные круизы по России" },
  { value: "riverForeignAsOnMainSite", label: "Речные круизы по миру" },
  { value: "seaAsOnMainSite", label: "Морские круизы" },
];

/** Валюта (API: currency=). 1 — RUB, 2 — USD, 3 — EUR, 4 — GBP. */
export const CURRENCY_OPTIONS = [
  { value: 1, label: "Рубль (RUB)" },
  { value: 2, label: "Доллар (USD)" },
  { value: 3, label: "Евро (EUR)" },
  { value: 4, label: "Фунт (GBP)" },
];

/** Варианты сортировки круизов (API: sort=...) */
export const CRUISE_SORT_OPTIONS = [
  { value: "date-asc", text: "По дате (сначала раньше)" },
  { value: "date-desc", text: "По дате (сначала позже)" },
  { value: "price-asc", text: "Дешевле" },
  { value: "price-desc", text: "Дороже" },
  { value: "length-asc", text: "По продолжительности (короткие)" },
  { value: "length-desc", text: "По продолжительности (длинные)" },
];

/** Форматирование числа с пробелами (для цены) */
const formatPrice = (v) =>
  v == null || v === "" ? "" : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const parsePrice = (str) => (str == null ? "" : String(str).replace(/\D/g, ""));

/** Диапазон цены для круизов (minPriceFrom, maxPriceTo). */
function CruisePriceDropdown({ minPriceFrom, maxPriceTo, onApply }) {
  const [min, setMin] = useState(() => (minPriceFrom != null ? formatPrice(minPriceFrom) : ""));
  const [max, setMax] = useState(() => (maxPriceTo != null ? formatPrice(maxPriceTo) : ""));

  React.useEffect(() => {
    setMin(minPriceFrom != null ? formatPrice(minPriceFrom) : "");
    setMax(maxPriceTo != null ? formatPrice(maxPriceTo) : "");
  }, [minPriceFrom, maxPriceTo]);

  const handleMinChange = (e) => setMin(formatPrice(parsePrice(e.target.value)));
  const handleMaxChange = (e) => setMax(formatPrice(parsePrice(e.target.value)));

  const handleApply = () => {
    const minVal = min ? Number(parsePrice(min)) : null;
    const maxVal = max ? Number(parsePrice(max)) : null;
    onApply?.(minVal, maxVal);
  };

  return (
    <div className={styled.priceDropdown}>
      <div className={styled.priceDropdown__row}>
        <div className={styled.priceDropdown__group}>
          <label className={styled.priceDropdown__label}>От</label>
          <input
            type="text"
            value={min}
            onChange={handleMinChange}
            className={styled.priceDropdown__input}
            placeholder="0"
            inputMode="numeric"
          />
        </div>
        <div className={styled.priceDropdown__group}>
          <label className={styled.priceDropdown__label}>До</label>
          <input
            type="text"
            value={max}
            onChange={handleMaxChange}
            className={styled.priceDropdown__input}
            placeholder="100 000"
            inputMode="numeric"
          />
        </div>
      </div>
      <button type="button" onClick={handleApply} className={styled.priceDropdown__apply}>
        Готово
      </button>
    </div>
  );
}

const Filter = ({
  departure: controlledDeparture,
  setDeparture: setControlledDeparture,
  direction: controlledDirection,
  setDirection: setControlledDirection,
  dateRange: controlledDateRange,
  setDateRange: setControlledDateRange,
  nightsFrom: controlledNightsFrom,
  nightsTo: controlledNightsTo,
  onNightsChange,
  onSearch,
  totalCount,
  // Тип круиза: riverAsOnMainSite | riverForeignAsOnMainSite | seaAsOnMainSite
  cruiseType = "riverAsOnMainSite",
  onCruiseTypeChange,
  // Валюта: 1 RUB, 2 USD, 3 EUR, 4 GBP
  currency = 1,
  onCurrencyChange,
  // Сортировка: date-asc, date-desc, price-asc, price-desc, length-asc, length-desc
  sort = "date-asc",
  onSortChange,
  // Диапазон цены (minPriceFrom, maxPriceTo)
  minPriceFrom = null,
  maxPriceTo = null,
  onPriceChange,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [internalDateRange, setInternalDateRange] = useState({ from: "", to: "" });
  const [internalDeparture, setInternalDeparture] = useState(null);
  const [internalDirection, setInternalDirection] = useState(null);
  const [[internalNightsFrom, internalNightsTo], setInternalNights] = useState([null, null]);

  const isControlled = controlledDeparture !== undefined || onSearch !== undefined;
  const departure = isControlled ? controlledDeparture : internalDeparture;
  const setDeparture = isControlled ? (setControlledDeparture || (() => { })) : setInternalDeparture;
  const direction = isControlled ? controlledDirection : internalDirection;
  const setDirection = isControlled ? (setControlledDirection || (() => { })) : setInternalDirection;
  const dateRange = isControlled && controlledDateRange ? controlledDateRange : internalDateRange;
  const setDateRange = isControlled && setControlledDateRange ? setControlledDateRange : setInternalDateRange;
  const nightsFrom = isControlled ? controlledNightsFrom : internalNightsFrom[0];
  const nightsTo = isControlled ? controlledNightsTo : internalNightsTo[1];
  const setNights = isControlled && onNightsChange
    ? (from, to) => onNightsChange(from, to)
    : (from, to) => setInternalNights([from, to]);

  const [showValidationErrors, setShowValidationErrors] = useState(false);

  const { data: citiesData, isLoading: citiesLoading } = useCitiesDepartures();
  const { data: pointsData, isLoading: pointsLoading } = usePointsInRoutes(POINTS_TYPE);

  /** Город отправления — cities-departures */
  const cityOptions = useMemo(() => {
    if (!citiesData?.data) return [];

    const getPriorityIndex = (label) => {
      if (!label) return Infinity;
      const name = String(label);
      for (let i = 0; i < PRIORITY_CITIES.length; i += 1) {
        if (name.includes(PRIORITY_CITIES[i])) return i;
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
      if (aPriority !== bPriority) return aPriority - bPriority;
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
    () => cityOptions.find((o) => o.value === departure || o.value === Number(departure)) ?? null,
    [cityOptions, departure]
  );
  const directionValue = useMemo(
    () => pointOptions.find((o) => o.value === direction || o.value === Number(direction)) ?? null,
    [pointOptions, direction]
  );

  const scrollToResults = () => {
    if (typeof window === "undefined") return;
    const topOffset = isMobile ? 112 : 164;
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        const resultsNode = document.getElementById("cruises-results");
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

  const triggerSearchWithScroll = () => {
    onSearch?.();
    scrollToResults();
  };

  const handleApplyMobileFilters = () => {
    triggerSearchWithScroll();
    setIsMobileFiltersOpen(false);
  };

  const handleResetMobileFilters = () => {
    setDeparture(null);
    setDirection(null);
    setDateRange({ from: "", to: "" });
    setNights(2, 14);
    onCruiseTypeChange?.("riverAsOnMainSite");
    onCurrencyChange?.(1);
    onSortChange?.("date-asc");
    onPriceChange?.(null, null);
  };

  const renderMainInputs = () => (
    <>
      <FilterInput
        label="Отправление"
        options={cityOptions}
        value={departureValue}
        onChange={(opt) => setDeparture(opt?.value ?? null)}
        isHome={true}
        dropdownTitle="Популярные города отправления"
        placeholder={citiesLoading ? "Загрузка..." : "Введите город"}
      />
      <FilterInput
        label="Направление"
        options={pointOptions}
        value={directionValue}
        isHome={true}
        onChange={(opt) => setDirection(opt?.value ?? null)}
        placeholder={pointsLoading ? "Загрузка..." : "Введите город"}
        dropdownTitle="Популярные города направления"
        renderOptionSuffix={(opt) =>
          opt?.countryName ? (
            <span className="option__country">, {opt.countryName}</span>
          ) : null
        }
      />
      <FilterNights
        valueFrom={nightsFrom}
        valueTo={nightsTo}
        onChange={setNights}
      />
      <div className={styled.filter__param}>
        <span className={styled.filter__param_label}>Даты отправления</span>
        <DateRangePickerTwo
          value={dateRange}
          onChange={setDateRange}
          placeholder="дд.мм.гггг – дд.мм.гггг"
          defaultRangeMonths={4}
        />
      </div>
      <FilterTourists
        className={styled.filter__param}
        hasError={false}
      />
    </>
  );

  return (
    <>
      <div className={styled.filter__tabs}>
        {CRUISE_TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`${styled.tab} ${cruiseType === tab.value ? styled.active : ""} filter--select`}
            onClick={() => onCruiseTypeChange?.(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styled.filter}>
        <div className={styled.filter__wrapper}>
          {!isMobile && renderMainInputs()}

          <button
            type="button"
            className={styled.filter__button}
            onClick={triggerSearchWithScroll}
          >
            Найти
          </button>
        </div>

        {isMobile && (
          <MobileDropdown
            isOpen={isMobileFiltersOpen}
            onClose={() => setIsMobileFiltersOpen(false)}
            title="Все фильтры"
            dropdownFilter={true}
          >
            <div className={styled.mobileFiltersContent}>
              {renderMainInputs()}

              <FilterSelect
                label="Сортировка"
                selectedText={
                  CRUISE_SORT_OPTIONS.find((o) => o.value === sort)?.text ??
                  "По дате (сначала раньше)"
                }
                dropdownClassName={"sort__dropdown"}
                openDirection="up"
                labelClassName={styled.mobileSelectLabel}
                className={
                  "filter__item filter__item--select results-toolbar__sort-btn"
                }
              >
                <div className={sortStyles.list}>
                  {CRUISE_SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${sortStyles.option} ${sort === opt.value ? sortStyles.active : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSortChange?.(opt.value);
                      }}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </FilterSelect>

              <FilterSelect
                label="Цена"
                selectedText={
                  minPriceFrom != null || maxPriceTo != null
                    ? [
                      minPriceFrom != null
                        ? `от ${formatPrice(minPriceFrom)}`
                        : null,
                      maxPriceTo != null ? `до ${formatPrice(maxPriceTo)}` : null,
                    ]
                      .filter(Boolean)
                      .join(" ")
                    : "Цена"
                }
                dropdownClassName="sort__dropdown price-dropdown-wide"
                openDirection="up"
                labelClassName={styled.mobileSelectLabel}
                className="filter__item filter__item--select results-toolbar__sort-btn"
              >
                <CruisePriceDropdown
                  minPriceFrom={minPriceFrom}
                  maxPriceTo={maxPriceTo}
                  onApply={onPriceChange}
                />
              </FilterSelect>

              <FilterSelect
                label="Валюта"
                selectedText={
                  CURRENCY_OPTIONS.find((o) => o.value === currency)?.label ??
                  "Рубль (RUB)"
                }
                dropdownClassName="sort__dropdown"
                openDirection="up"
                labelClassName={styled.mobileSelectLabel}
                className="filter__item filter__item--select results-toolbar__sort-btn"
              >
                <div className={sortStyles.list}>
                  {CURRENCY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${sortStyles.option} ${currency === opt.value ? sortStyles.active : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCurrencyChange?.(opt.value);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </FilterSelect>

              <div className={styled.mobileButtonsRow}>
                <button
                  type="button"
                  className={styled.mobileResetButton}
                  onClick={handleResetMobileFilters}
                >
                  Сбросить
                </button>
                <button
                  type="button"
                  className={`${styled.filter__button} ${styled.mobileApplyButton}`}
                  onClick={handleApplyMobileFilters}
                >
                  Применить
                </button>
              </div>
            </div>
          </MobileDropdown>
        )}

        <div className={styled.filter__footer}>
          <div className={styled.filter__footerWrapper}>
            {!isMobile && (
              <>
                <FilterSelect
                  label="Сортировка"
                  selectedText={CRUISE_SORT_OPTIONS.find((o) => o.value === sort)?.text ?? "По дате (сначала раньше)"}
                  dropdownClassName={"sort__dropdown"}
                  className={
                    "filter__item filter__item--select results-toolbar__sort-btn"
                  }
                >
                  <div className={sortStyles.list}>
                    {CRUISE_SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`${sortStyles.option} ${sort === opt.value ? sortStyles.active : ""}`}
                        onClick={(e) => { e.stopPropagation(); onSortChange?.(opt.value); }}
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </FilterSelect>
                <FilterSelect
                  label="Цена"
                  selectedText={
                    minPriceFrom != null || maxPriceTo != null
                      ? [minPriceFrom != null ? `от ${formatPrice(minPriceFrom)}` : null, maxPriceTo != null ? `до ${formatPrice(maxPriceTo)}` : null].filter(Boolean).join(" ")
                      : "Цена"
                  }
                  dropdownClassName="sort__dropdown price-dropdown-wide"
                  className="filter__item filter__item--select results-toolbar__sort-btn"
                >
                  <CruisePriceDropdown
                    minPriceFrom={minPriceFrom}
                    maxPriceTo={maxPriceTo}
                    onApply={onPriceChange}
                  />
                </FilterSelect>
                <FilterSelect
                  label="Валюта"
                  selectedText={CURRENCY_OPTIONS.find((o) => o.value === currency)?.label ?? "Рубль (RUB)"}
                  dropdownClassName="sort__dropdown"
                  className="filter__item filter__item--select results-toolbar__sort-btn"
                >
                  <div className={sortStyles.list}>
                    {CURRENCY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`${sortStyles.option} ${currency === opt.value ? sortStyles.active : ""}`}
                        onClick={(e) => { e.stopPropagation(); onCurrencyChange?.(opt.value); }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSelect>
              </>
            )}
            {isMobile && (
              <button
                type="button"
                className={styled.filter__all}
                onClick={() => setIsMobileFiltersOpen(true)}
              >
                Все фильтры
                <svg
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                  xmlns:xlink="http://www.w3.org/1999/xlink"
                  width="20.000000"
                  height="20.000000"
                  fill="none"
                  customFrame="#000000"
                >
                  <rect
                    id="vuesax/linear/setting-4"
                    width="20.000000"
                    height="20.000000"
                    x="0.000000"
                    y="0.000000"
                    fill="rgb(255,255,255)"
                    fill-opacity="0"
                  />
                  <g id="vuesax/linear/setting-4">
                    <g id="setting-4">
                      <path
                        id="Vector"
                        d="M18.3335 5.41699L13.3335 5.41699"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path
                        id="Vector"
                        d="M4.99984 5.41699L1.6665 5.41699"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path
                        id="Vector"
                        d="M8.33317 8.33333C6.72234 8.33333 5.4165 7.0275 5.4165 5.41667C5.4165 3.80584 6.72234 2.5 8.33317 2.5C9.944 2.5 11.2498 3.80584 11.2498 5.41667C11.2498 7.0275 9.944 8.33333 8.33317 8.33333Z"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path
                        id="Vector"
                        d="M18.3333 14.583L15 14.583"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path
                        id="Vector"
                        d="M6.6665 14.583L1.6665 14.583"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path
                        id="Vector"
                        d="M11.6667 17.5003C10.0558 17.5003 8.75 16.1945 8.75 14.5837C8.75 12.9728 10.0558 11.667 11.6667 11.667C13.2775 11.667 14.5833 12.9728 14.5833 14.5837C14.5833 16.1945 13.2775 17.5003 11.6667 17.5003Z"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.500000"
                      />
                      <path id="Vector" opacity="0" />
                    </g>
                  </g>
                </svg>
              </button>
            )}
          </div>
          <p className={styled.filter__count}>
            {typeof totalCount === "number" ? `Найдено ${totalCount} круизов` : "Найдено 8 круизов"}
          </p>
        </div>
      </div>
    </>
  );
};

export default Filter;
