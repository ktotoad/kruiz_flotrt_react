"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import TourCard from "@/entities/tour-card"; // Импорт из entities

import "./Cards.css";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import {
  continueTourSearch,
  fetchHotelDetails,
  fetchTourSearchResults,
  fetchTourSearchStatus,
} from "@/shared/api/tourvisorApi";

import {
  MONTHS_RU_SHORT,
  formatShortRuDate,
  currencySymbol,
  operatorLogoByName,
  INITIAL_RESULTS_LIMIT,
  getHotelSortPrice,
  getHotelSortRating
} from '../model/utils'
import Loader from "@/widgets/loader/ui/Loader";



const Cards = () => {
  const { search, filters } = useToursFilterStore();
  const searchId = search?.id;
  const sortValue = filters?.sort?.value ?? "popularity";

  const [rawHotels, setRawHotels] = useState(null);
  const [statusData, setStatusData] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const [noMore, setNoMore] = useState(false);
  const [error, setError] = useState("");
  const [hotelImagesById, setHotelImagesById] = useState({});
  const [displayedHotelsCount, setDisplayedHotelsCount] = useState(
    INITIAL_RESULTS_LIMIT,
  );

  const latestSearchIdRef = useRef(null);
  const timeoutsRef = useRef([]);

  const clearTimers = () => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  };

  const fetchAndUpdate = async (activeSearchId) => {
    const [nextStatus, nextHotels] = await Promise.all([
      fetchTourSearchStatus(activeSearchId, { operatorStatus: false }).catch(
        () => null,
      ),
      fetchTourSearchResults(activeSearchId, { limit: 200 }),
    ]);
    const hotelsArr = Array.isArray(nextHotels) ? nextHotels : [];
    if (latestSearchIdRef.current !== activeSearchId) return;
    setStatusData(nextStatus);
    setRawHotels(hotelsArr);
    return { nextStatus, hotels: hotelsArr };
  };

  const getFoundObjectsCountFromStatus = (s) => {
    if (!s || typeof s !== "object") return null;
    // Tourvisor в статусе обычно отдаёт счётчики (tours/hotels). На всякий случай пробуем несколько вариантов.
    const candidates = [
      s.hotels,
      s.hotelsCount,
      s.hotelCount,
      s.objects,
      s.objectsCount,
      s.foundHotels,
      s.tours,
      s.toursCount,
      s.foundTours,
    ];
    for (const v of candidates) {
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
    return null;
  };

  const fetchStatusOnly = async (activeSearchId) => {
    const nextStatus = await fetchTourSearchStatus(activeSearchId, {
      operatorStatus: false,
    });
    if (latestSearchIdRef.current !== activeSearchId) return null;
    setStatusData(nextStatus);
    return nextStatus;
  };

  const fetchResultsOnly = async (activeSearchId) => {
    const nextHotels = await fetchTourSearchResults(activeSearchId, {
      limit: INITIAL_RESULTS_LIMIT,
    });
    // Лог для отладки: сырой ответ API поиска туров (под карточки TourTicket)
    const isArray = Array.isArray(nextHotels);
    const first = isArray && nextHotels.length > 0 ? nextHotels[0] : nextHotels;
    console.log('[TourTicket] Сырой ответ API поиска (fetchTourSearchResults):', {
      isArray,
      count: isArray ? nextHotels.length : '-',
      firstHotelKeys: first != null && typeof first === 'object' ? Object.keys(first) : [],
      firstHotelToursCount: Array.isArray(first?.tours) ? first.tours.length : 0,
    });
    const hotelsArr = isArray ? nextHotels : [];
    if (latestSearchIdRef.current !== activeSearchId) return [];
    setRawHotels(hotelsArr);
    return hotelsArr;
  };

  useEffect(() => {

    clearTimers();
    setError("");
    setNoMore(false);
    setStatusData(null);
    setRawHotels(null);
    setHotelImagesById({});
    setDisplayedHotelsCount(INITIAL_RESULTS_LIMIT); // Сбрасываем счётчик при новом поиске

    if (!searchId) {
      setIsWaiting(false);
      return;
    }

    latestSearchIdRef.current = searchId;
    setIsWaiting(true);

    // Логика: дергаем status. Если объектов >= 2 — показываем выдачу и останавливаемся.
    // Если < 2 — продолжаем опрос: через 3 и 5 секунд, затем каждые 5 секунд.
    const scheduleAbsolute = [1000, 3000, 5000]; // мс от старта
    const scheduleIntervals = [
      scheduleAbsolute[0],
      scheduleAbsolute[1] - scheduleAbsolute[0],
      scheduleAbsolute[2] - scheduleAbsolute[1],
    ];

    let cancelled = false;
    const poll = async (stepIdx) => {
      if (cancelled || latestSearchIdRef.current !== searchId) return;

      try {
        const s = await fetchStatusOnly(searchId);
        if (cancelled || latestSearchIdRef.current !== searchId) return;

        const found = getFoundObjectsCountFromStatus(s);
        const progress = Number(s?.progress);
        const statusStr = String(s?.status || "").toLowerCase();
        const finished = Number.isFinite(progress)
          ? progress === 100
          : statusStr === "finished" ||
          statusStr === "done" ||
          statusStr === "complete";

        if (found != null) {
          if (found >= 2) {
            await fetchResultsOnly(searchId);
            clearTimers();
            setIsWaiting(false);
            return;
          }
          if (finished) {
            // Поиск завершён, но объектов меньше 2 — дальше не опрашиваем.
            setIsWaiting(false);
            return;
          }
        } else {
          // Если API статуса не отдает счётчики — в качестве запасного варианта проверяем фактический список результатов.
          const hotelsArr = await fetchResultsOnly(searchId);
          if (hotelsArr.length >= 2) {
            clearTimers();
            setIsWaiting(false);
            return;
          }
          if (finished) {
            setIsWaiting(false);
            return;
          }
        }

        const nextDelay =
          stepIdx < scheduleIntervals.length
            ? scheduleIntervals[stepIdx]
            : 5000;
        const nextStep = stepIdx + 1;
        timeoutsRef.current.push(setTimeout(() => poll(nextStep), nextDelay));
      } catch (e) {
        if (latestSearchIdRef.current === searchId) {
          setError(e?.message || "Ошибка получения статуса поиска");
          setIsWaiting(false);
        }
      }
    };

    // стартуем через 1 секунду
    timeoutsRef.current.push(setTimeout(() => poll(0), scheduleIntervals[0]));

    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [searchId]);

  const hotelsCount = useMemo(
    () => (Array.isArray(rawHotels) ? rawHotels.length : 0),
    [rawHotels],
  );

  // Подгружаем фотографии по hotelId для всех показанных отелей
  useEffect(() => {
    if (!searchId) return;
    if (!Array.isArray(rawHotels) || rawHotels.length < 2) return;

    let cancelled = false;
    // Загружаем фотографии для всех показанных отелей (не только первых 10)
    const ids = rawHotels
      .map((h) => Number(h?.id))
      .filter((n) => Number.isFinite(n))
      .slice(0, displayedHotelsCount);

    const missing = ids.filter((id) => !hotelImagesById[id]);
    if (missing.length === 0) return;

    (async () => {
      const results = await Promise.allSettled(
        missing.map(async (id) => {
          const data = await fetchHotelDetails(id);
          const obj = Array.isArray(data) ? data[0] : data;
          const images = Array.isArray(obj?.images)
            ? obj.images.filter(Boolean)
            : [];
          return { id, images };
        }),
      );

      if (cancelled) return;
      setHotelImagesById((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled") {
            next[r.value.id] = r.value.images;
          }
        }
        return next;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [searchId, rawHotels, displayedHotelsCount]);

  const toursCount = useMemo(() => {
    if (!Array.isArray(rawHotels)) return 0;
    return rawHotels.reduce(
      (acc, h) => acc + (Array.isArray(h?.tours) ? h.tours.length : 0),
      0,
    );
  }, [rawHotels]);

  const isSearchFinished = useMemo(() => {
    if (!statusData) return false;
    const progress = Number(statusData.progress);
    const status = String(statusData.status || "").toLowerCase();
    return (
      progress === 100 ||
      status === "finished" ||
      status === "done" ||
      status === "complete"
    );
  }, [statusData]);

  const tours = useMemo(() => {
    // Пока поиск не запускали — оставляем мок, чтобы страница не была пустой
    if (!searchId) return [];

    if (!Array.isArray(rawHotels)) return [];
    if (hotelsCount < 2) return [];

    // Сортировка на фронте: популярность = порядок с API, цена asc/desc, рейтинг desc
    let sortedHotels = [...rawHotels];
    if (sortValue === "price_asc") {
      sortedHotels.sort((a, b) => getHotelSortPrice(a) - getHotelSortPrice(b));
    } else if (sortValue === "price_desc") {
      sortedHotels.sort((a, b) => getHotelSortPrice(b) - getHotelSortPrice(a));
    } else if (sortValue === "rating_desc") {
      sortedHotels.sort((a, b) => getHotelSortRating(b) - getHotelSortRating(a));
    }
    // Показываем только первые displayedHotelsCount отелей
    return sortedHotels.slice(0, displayedHotelsCount).map((hotel, idx) => {
      const hotelId = hotel?.id != null ? Number(hotel.id) : null;
      const detailsImages =
        hotelId != null && Number.isFinite(hotelId)
          ? hotelImagesById[hotelId]
          : null;
      const images =
        Array.isArray(detailsImages) && detailsImages.length > 0
          ? detailsImages
          : hotel?.picturelink
            ? [hotel.picturelink]
            : [];

      const region = hotel?.region?.name;
      const subRegion = hotel?.subRegion?.name;
      const location = [subRegion, region].filter(Boolean).join(", ");
      const seaDistance =
        hotel?.seaDistance != null ? `${hotel.seaDistance} м до моря` : "";

      const hotelPrice = Number(hotel?.price);
      const minTourPrice = Array.isArray(hotel?.tours)
        ? hotel.tours.reduce((min, t) => {
          const p = Number(t?.price);
          if (!Number.isFinite(p)) return min;
          return min == null ? p : Math.min(min, p);
        }, null)
        : null;

      const tickets = (Array.isArray(hotel?.tours) ? hotel.tours : []).map(
        (t) => {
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
            meal: t?.meal?.russianName
              ? `Номер · ${t.meal.russianName}`
              : "Номер",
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
        },
      );

      const lat = Number(hotel?.common?.latitude ?? hotel?.latitude);
      const lon = Number(hotel?.common?.longitude ?? hotel?.longitude);

      return {
        id: hotel?.id ?? hotel?.hotelId ?? `${hotel?.name || "hotel"}-${idx}`,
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
    });
  }, [rawHotels, searchId, hotelsCount, hotelImagesById, displayedHotelsCount, sortValue]);

  const canRenderSearchResults = !!searchId && hotelsCount >= 2;
  const finishedNoResults =
    !!searchId && isSearchFinished && !canRenderSearchResults && !isWaiting;
  const showMoreVisible = !!searchId && !noMore && canRenderSearchResults;

  const handleShowMore = async () => {
    if (!searchId || isContinuing || noMore) return;
    setIsContinuing(true);
    setError("");

    try {
      // Увеличиваем количество показанных отелей на 10
      const newDisplayedCount = displayedHotelsCount + INITIAL_RESULTS_LIMIT;

      // Проверяем, есть ли уже загруженные отели в rawHotels
      const currentHotelsCount = Array.isArray(rawHotels)
        ? rawHotels.length
        : 0;

      // Если нужно больше отелей, чем уже загружено, вызываем continue и обновляем результаты
      if (newDisplayedCount > currentHotelsCount) {
        await continueTourSearch(searchId);
        // continue запускает доп. запросы к операторам — результаты появляются не мгновенно
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));

        let nextHotelsCount = currentHotelsCount;
        let searchFinished = false;

        for (const delay of [1000, 3000]) {
          await wait(delay);
          const upd = await fetchAndUpdate(searchId);
          nextHotelsCount = Array.isArray(upd?.hotels)
            ? upd.hotels.length
            : currentHotelsCount;

          // Проверяем, завершён ли поиск
          if (upd?.nextStatus) {
            const progress = Number(upd.nextStatus.progress);
            const status = String(upd.nextStatus.status || "").toLowerCase();
            searchFinished =
              progress === 100 ||
              status === "finished" ||
              status === "done" ||
              status === "complete";
          }

          // Если получили достаточно отелей или поиск завершён, останавливаемся
          if (nextHotelsCount >= newDisplayedCount || searchFinished) break;
        }

        // Если поиск завершён и больше нет результатов, скрываем кнопку
        if (searchFinished && nextHotelsCount <= displayedHotelsCount) {
          setNoMore(true);
        }
      }

      // Увеличиваем счётчик показанных отелей
      // slice(0, displayedHotelsCount) в useMemo автоматически ограничит количество
      setDisplayedHotelsCount(newDisplayedCount);

      // Фотографии для новых отелей загрузятся автоматически через useEffect
    } catch (e) {
      setError(e?.message || "Ошибка продолжения поиска");
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <section className="cards">
      <div
        className={`cards__container ${isWaiting && !canRenderSearchResults ? "loading" : ""} container`}
      >
        {searchId ? (
          <>
            {error ? (
              <p style={{ marginBottom: 12, color: "#e03a3a" }}>{error}</p>
            ) : null}
            {isWaiting && !canRenderSearchResults ? (
              <Loader />
            ) : null}
            {finishedNoResults ? (
              <p style={{ marginBottom: 12, marginTop: 24, color: "#adb7c0", fontSize: "24px", fontWeight: '800', textAlign: "center" }}>
                По вашему запросу ничего не найдено.
              </p>
            ) : !isWaiting && !canRenderSearchResults ? (
              <p style={{ marginBottom: 12, marginTop: 24, color: "#adb7c0", fontSize: "24px", fontWeight: '800', textAlign: "center" }}>
                Пока найдено меньше двух результатов — подождите, результаты
                обновляются.
              </p>
            ) : null}
          </>
        ) : null}

        <ul className="cards__list">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </ul>
        {showMoreVisible ? (
          <button
            className="cards__more"
            onClick={handleShowMore}
            disabled={isContinuing}
          >
            {isContinuing ? "Загрузка..." : "Показать еще"}
          </button>
        ) : null}
      </div>
    </section>
  );
};

export default Cards;
