"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useMediaQuery } from "react-responsive";
import "./ResultsToolbar.css";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import FilterSelect from "@/shared/ui/filter-select";
import SortDropdown from "@/shared/ui/filter-select/ui/sort-dropdown/SortDropdown";
import {
  fetchTourSearchStatus,
  fetchTourSearchResults,
} from "@/shared/api/tourvisorApi";
import EntitiesMap from "@/shared/ui/entities-map/";

const mockHotels = [
  {
    id: 1,
    name: "Valo Network",
    address: "ул. Салова, 61к5 · 6,7 км от центра",
    rating: 8,
    badgeRating: 3,
    reviews: 532,
    price: "12 600 ₽",
    nights: "за 4 ночи",
    coordinates: [55.7912, 49.1156], // Казань
    images: [
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 2,
    name: "Апарт-отель ARTSTUDIO",
    address: "пр. Ленина, 15 · 1.2 км от центра",
    rating: 9,
    badgeRating: 4,
    reviews: 1240,
    price: "18 900 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7875, 49.1192], // Казань, ул. Баумана
    images: [
      "https://ir.ozone.ru/s3/hotels-widget-api/operators_dir/c2400/ozonhotels_5980967863000_ymxhm8jhprwivqjwnob_umwsuuyhmbod.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "satisfied",
  },
  {
    id: 3,
    name: "City Comfort Inn",
    address: "ул. Гоголя, 22 · 3.1 км от центра",
    rating: 7,
    badgeRating: 3,
    reviews: 892,
    price: "9 400 ₽",
    nights: "за 2 ночи",
    coordinates: [55.775, 49.135], // Казань, район Ривьеры
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/398455/888361.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 4,
    name: "Park View Resort",
    address: "наб. Реки, 8 · 5.0 км от центра",
    rating: 8.5,
    badgeRating: 5,
    reviews: 2105,
    price: "22 300 ₽",
    nights: "за 5 ночей",
    coordinates: [55.79, 49.115], // Казань, Столыпинский сад
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 5,
    name: "Sunset Hotel",
    address: "ул. Пушкина, 10 · 2.3 км от центра",
    rating: 8.2,
    badgeRating: 4,
    reviews: 764,
    price: "15 200 ₽",
    nights: "за 3 ночи",
    coordinates: [55.785, 49.125], // Казань, центр
    images: [
      "https://www.arbat-house.com/upload/iblock/041/0t7dywblai1vfp1x7t7tdf2bm0sq1gix.webp",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "satisfied",
  },
  {
    id: 6,
    name: "River Palace",
    address: "наб. Фонтанки, 25 · 1.1 км от центра",
    rating: 9.1,
    badgeRating: 5,
    reviews: 1892,
    price: "28 500 ₽",
    nights: "за 4 ночи",
    coordinates: [55.789, 49.12], // Казань, набережная
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/662128/4767812.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 7,
    name: "Grand Hotel Europa",
    address: "ул. Баумана, 45 · 0.5 км от центра",
    rating: 9.5,
    badgeRating: 5,
    reviews: 3200,
    price: "45 000 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7887, 49.1221], // Казань, центр
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 8,
    name: "Boutique Hotel",
    address: "ул. Профсоюзная, 12 · 0.8 км от центра",
    rating: 8.8,
    badgeRating: 4,
    reviews: 567,
    price: "19 500 ₽",
    nights: "за 2 ночи",
    coordinates: [55.786, 49.118], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/398455/888361.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 9,
    name: "Comfort Stay",
    address: "ул. Декабристов, 87 · 2.1 км от центра",
    rating: 7.5,
    badgeRating: 3,
    reviews: 445,
    price: "8 900 ₽",
    nights: "за 2 ночи",
    coordinates: [55.78, 49.13], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 10,
    name: "Nevsky View",
    address: "ул. Московская, 100 · 1.5 км от центра",
    rating: 8.3,
    badgeRating: 4,
    reviews: 890,
    price: "16 700 ₽",
    nights: "за 3 ночи",
    coordinates: [55.784, 49.123], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/662128/4767812.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
];

const transformApiHotelsToMap = (apiResults) => {
  if (!Array.isArray(apiResults)) return [];

  return apiResults.map((hotel) => {
    const cheapestTour = hotel.tours?.length
      ? [...hotel.tours].sort((a, b) => a.price - b.price)[0]
      : null;

    const price = cheapestTour ? cheapestTour.price : 0;
    const nightsCount = cheapestTour ? cheapestTour.nights : 0;


    return {
      id: cheapestTour.id,
      name: hotel.name,
      address:
        `${hotel.region?.name || ""}, ${hotel.subRegion?.name || ""}`.trim() ||
        "Турция",
      rating: hotel.rating || 8.0,
      badgeRating: Math.floor(hotel.rating || 4),
      reviews: 1240,
      price: `${price.toLocaleString("ru-RU")} ₽`,
      nights: nightsCount
        ? `за ${nightsCount} ноч${nightsCount === 1 ? "ь" : nightsCount < 5 ? "и" : "ей"}`
        : "—",
      coordinates: [hotel.latitude, hotel.longitude],
      images: hotel.picturelink
        ? [hotel.picturelink]
        : ["https://via.placeholder.com/600x400?text=Hotel"],
      tag: hotel.tours?.some((t) => t.isPromo) ? "recommended" : undefined,
    };
  });
};
// Функция для правильного склонения слова "тур"
const getToursDeclension = (count) => {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return "туров";
  if (n1 > 1 && n1 < 5) return "тура";
  if (n1 === 1) return "тур";
  return "туров";
};

const ResultsToolbar = () => {
  const { filters, resetFilters, search } = useToursFilterStore();
  const searchId = search?.id;
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [toursCount, setToursCount] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const latestSearchIdRef = useRef(null);
  const timeoutsRef = useRef([]);
  //map
  const [mapHotels, setMapHotels] = useState([]);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [hoveredHotelId, setHoveredHotelId] = useState(null);
  const [setSelectedHotelId] = useState(null);

  const handleHotelHover = (hotelId) => {
    setHoveredHotelId(hotelId);
  };

  const handleHotelClick = (hotel) => {
    setSelectedHotelId(hotel.id);
  };

  useEffect(() => {
    console.log(mapHotels);
  }, [mapHotels])

  // Функция для получения количества туров из статуса
  const getToursCountFromStatus = (statusData) => {
    if (!statusData || typeof statusData !== "object") return null;
    const candidates = [
      statusData.tours,
      statusData.toursCount,
      statusData.foundTours,
    ];
    for (const v of candidates) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return null;
  };

  // Функция для подсчёта туров из результатов
  const countToursFromResults = (hotels) => {
    if (!Array.isArray(hotels)) return 0;
    return hotels.reduce(
      (acc, h) => acc + (Array.isArray(h?.tours) ? h.tours.length : 0),
      0,
    );
  };

  // Проверка, завершён ли поиск
  const isSearchFinished = (statusData) => {
    if (!statusData) return false;
    const progress = Number(statusData.progress);
    const status = String(statusData.status || "").toLowerCase();
    return (
      progress === 100 ||
      status === "finished" ||
      status === "done" ||
      status === "complete"
    );
  };

  // Polling статуса и результатов
  useEffect(() => {
    if (!searchId) {
      setToursCount(null);
      setIsLoading(false);
      return;
    }

    latestSearchIdRef.current = searchId;
    setIsLoading(true);
    setToursCount(null);

    let cancelled = false;

    const poll = async () => {
      if (cancelled || latestSearchIdRef.current !== searchId) return;

      try {
        const statusData = await fetchTourSearchStatus(searchId, {
          operatorStatus: false,
        });

        if (cancelled || latestSearchIdRef.current !== searchId) return;

        const finished = isSearchFinished(statusData);
        const countFromStatus = getToursCountFromStatus(statusData);

        // Если поиск завершён, получаем точное количество из результатов
        if (finished) {
          try {
            const results = await fetchTourSearchResults(searchId, {
              limit: 200,
            });
            console.log(results);
            const transformed = transformApiHotelsToMap(results);
            setMapHotels(transformed);
            const countFromResults = countToursFromResults(results);

            if (cancelled || latestSearchIdRef.current !== searchId) return;

            setToursCount(
              countFromResults > 0 ? countFromResults : countFromStatus || 0,
            );
            setIsLoading(false);
            return;
          } catch (e) {
            // Если не удалось получить результаты, используем количество из статуса
            if (countFromStatus != null) {
              setToursCount(countFromStatus);
              setIsLoading(false);
            }
            return;
          }
        }

        // Если поиск ещё не завершён, показываем количество из статуса (если есть)
        if (countFromStatus != null) {
          setToursCount(countFromStatus);
        }

        // Продолжаем polling каждые 3 секунды, пока поиск не завершится
        if (!finished) {
          const timeoutId = setTimeout(() => poll(), 3000);
          timeoutsRef.current.push(timeoutId);
        } else {
          setIsLoading(false);
        }
      } catch (e) {
        if (latestSearchIdRef.current === searchId) {
          setIsLoading(false);
        }
      }
    };

    // Начинаем polling через 1 секунду
    const initialTimeout = setTimeout(() => poll(), 1000);
    timeoutsRef.current.push(initialTimeout);

    return () => {
      cancelled = true;
      timeoutsRef.current.forEach((t) => clearTimeout(t));
      timeoutsRef.current = [];
    };
  }, [searchId]);

  // Формируем текст с количеством туров
  const toursCountText = useMemo(() => {
    if (!searchId) return null;
    if (isLoading && toursCount === null) return "Идёт поиск туров...";
    if (toursCount === null || toursCount === 0) return "Туры не найдены";
    return `Найдено ${toursCount} ${getToursDeclension(toursCount)}`;
  }, [searchId, toursCount, isLoading]);
  return (
    <>
      <div className="results-toolbar">
        <div className="results-toolbar__container container">
          <div className="results-toolbar__left">
            <FilterSelect
              label="По популярности"
              selectedText={filters.sort?.text}
              dropdownClassName={"sort__dropdown"}
              className={
                "filter__item filter__item--select results-toolbar__sort-btn"
              }
            >
              <SortDropdown></SortDropdown>
            </FilterSelect>
            <button
              onClick={() => setIsMapOpen(true)}
              className="results-toolbar__map-btn"
            >
              Показать на карте
              <svg
                className="results-toolbar__map-icon"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.9082 6.48348V14.5918C1.9082 16.1751 3.0332 16.8251 4.39987 16.0418L6.3582 14.9251C6.7832 14.6835 7.49154 14.6585 7.9332 14.8835L12.3082 17.0751C12.7499 17.2918 13.4582 17.2751 13.8832 17.0335L17.4915 14.9668C17.9499 14.7001 18.3332 14.0501 18.3332 13.5168V5.40848C18.3332 3.82514 17.2082 3.17514 15.8415 3.95848L13.8832 5.07514C13.4582 5.31681 12.7499 5.34181 12.3082 5.11681L7.9332 2.93348C7.49154 2.71681 6.7832 2.73348 6.3582 2.97514L2.74987 5.04181C2.2832 5.30848 1.9082 5.95848 1.9082 6.48348Z"
                  stroke="#212A33"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.13379 3.3335V14.1668"
                  stroke="#212A33"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13.1084 5.5166V16.6666"
                  stroke="#212A33"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="results-toolbar__right">
            {toursCountText ? (
              <span className="results-toolbar__count">{toursCountText}</span>
            ) : null}
            {!isMobile && (<>
              <button
                type="button"
                onClick={resetFilters}
                className="results-toolbar__action-btn results-toolbar__action-btn--reset"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9.14688 13.5H4.66687C2.82687 13.5 1.33354 12.0067 1.33354 10.1667V5.83333C1.33354 3.99333 2.82687 2.5 4.66687 2.5H9.14688C10.0869 2.5 10.9802 2.89333 11.6135 3.59333L13.9669 6.18C14.9069 7.21333 14.9069 8.78667 13.9669 9.82L11.6135 12.4067C10.9802 13.1067 10.0869 13.5 9.14688 13.5Z"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.33362 9.64685L8.62695 6.35352"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8.62695 9.64685L5.33362 6.35352"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                  />
                </svg>
                Сбросить фильтры
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="results-toolbar__action-btn results-toolbar__action-btn--reset"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9.14688 13.5H4.66687C2.82687 13.5 1.33354 12.0067 1.33354 10.1667V5.83333C1.33354 3.99333 2.82687 2.5 4.66687 2.5H9.14688C10.0869 2.5 10.9802 2.89333 11.6135 3.59333L13.9669 6.18C14.9069 7.21333 14.9069 8.78667 13.9669 9.82L11.6135 12.4067C10.9802 13.1067 10.0869 13.5 9.14688 13.5Z"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.33362 9.64685L8.62695 6.35352"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8.62695 9.64685L5.33362 6.35352"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                  />
                </svg>
                Сбросить цену
              </button></>)}
          </div>
        </div>
      </div>
      <EntitiesMap
        hotels={mapHotels}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        hoveredHotelId={hoveredHotelId}
        onHotelHover={handleHotelHover}
        onHotelClick={handleHotelClick}
      />
    </>
  );
};

export default ResultsToolbar;
