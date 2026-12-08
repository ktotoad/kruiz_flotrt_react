"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Link } from "@/shared/lib/router";
import { TourCardSwiper } from "@/widgets/tour-card-swiper/ui/TourCardSwiper";
import TourInfo from "./TourInfo"; // Вынесенный блок с инфо
import TicketsList from "./TicketsList"; // Вынесенный список билетов
import { TourLink } from "@/shared/ui/TourLink/TourLink";
import { fetchTourFlights } from "@/shared/api/tourvisorApi";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";
import EntitiesMap from "@/shared/ui/entities-map";
import { tourToMapHotel } from "../lib/tourToMapHotel";
import "./TourCard.css";

// ВРЕМЕННЫЙ флаг для тестирования:
// - не отправляем реальные запросы tours/{tourId}/flights
// - всегда показываем состояние «ожидания перелётов» при раскрытой карточке
// Поставь в false, когда будешь готов включить реальные запросы.
const DEBUG_ALWAYS_LOADING_FLIGHTS = false;

export const TourCard = ({ tour }) => {
  if (!tour || Object.keys(tour).length === 0) return null;
  console.log('tour', tour.tickets[0].tourId);
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const isFav = isFavorite(tour.id);
  const [isOpen, setIsOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [flightsByTourId, setFlightsByTourId] = useState({});

  const mapHotels = useMemo(() => {
    const h = tourToMapHotel(tour);

    return h ? [h] : [];
  }, [tour]);

  const handleShowOnMap = () => {
    if (mapHotels.length === 0) return;
    setIsMapOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    if (DEBUG_ALWAYS_LOADING_FLIGHTS) return;
    const tickets = Array.isArray(tour.tickets) ? tour.tickets : [];
    const ids = Array.from(
      new Set(
        tickets.map((t) => Number(t.tourId)).filter((n) => Number.isFinite(n)),
      ),
    ).filter((id) => !flightsByTourId[id]);

    if (ids.length === 0) return;

    let cancelled = false;

    (async () => {
      const results = await Promise.allSettled(
        ids.map(async (id) => {
          // Используем RUB как основную валюту перелётов
          const data = await fetchTourFlights(id, "RUB");

          // Проверяем наличие ошибки в ответе
          if (data?.error) {
            console.error(
              `Ошибка получения перелётов для тура ${id}:`,
              data.error,
            );
            // Возвращаем null, чтобы не сохранять данные для этого tourId
            return { id, error: true };
          }

          const flights = Array.isArray(data?.flights) ? data.flights : [];
          const first = flights[0];
          const forward = Array.isArray(first?.backward)
            ? first.forward[0]
            : null;
          const backward = Array.isArray(first?.backward)
            ? first.backward[0]
            : null;

          return {
            id,
            forwardCompany: forward?.company?.name || null,
            forwardNumber: forward?.number || null,
            forwardLogo:
              forward?.company?.logo || forward?.company?.thumb || null,
            backwardCompany: backward?.company?.name || null,
            backwardNumber: backward?.number || null,
            backwardLogo:
              backward?.company?.logo || backward?.company?.thumb || null,
          };
        }),
      );

      if (cancelled) return;

      setFlightsByTourId((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled" && r.value) {
            const v = r.value;
            // Пропускаем записи с ошибками - не сохраняем их, чтобы блок перелётов не показывался
            if (v.error) continue;

            next[v.id] = {
              forwardCompany: v.forwardCompany,
              forwardNumber: v.forwardNumber,
              forwardLogo: v.forwardLogo,
              backwardCompany: v.backwardCompany,
              backwardNumber: v.backwardNumber,
              backwardLogo: v.backwardLogo,
            };
          }
        }
        return next;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, tour.tickets, flightsByTourId]);
  const enhancedTickets = Array.isArray(tour.tickets)
    ? tour.tickets.map((ticket) => {
      const info = flightsByTourId[Number(ticket.tourId)];
      if (!info) return ticket;
      return {
        ...ticket,
        outboundFlight: {
          ...ticket.outboundFlight,
          airlineName:
            info.forwardCompany || ticket.outboundFlight.airlineName,
          code: info.forwardNumber || ticket.outboundFlight.code,
          airlineLogo: info.forwardLogo || ticket.outboundFlight.airlineLogo,
        },
        returnFlight: {
          ...ticket.returnFlight,
          airlineName:
            info.backwardCompany || ticket.returnFlight.airlineName,
          code: info.backwardNumber || ticket.returnFlight.code,
          airlineLogo: info.backwardLogo || ticket.returnFlight.airlineLogo,
        },
      };
    })
    : tour.tickets;

  const hasFlightsInfo =
    Array.isArray(tour.tickets) &&
    tour.tickets.some((t) => flightsByTourId[Number(t.tourId)]);

  const isFlightsLoading =
    isOpen && (DEBUG_ALWAYS_LOADING_FLIGHTS || !hasFlightsInfo);

  return (
    <li className="cards__list-el card">
      <article className="card__wrapper">
        <TourCardSwiper images={tour.images} />

        <div className="card__info">
          <div className="card__info-header">
            <div className="card__info-wrapper">
              <div className="card__hero">
                <div className="card__hero-info">
                  <p className="card__hero-info-text">{tour.location}</p>
                  <span className="card__hero-point"> · </span>
                  <p className="card__hero-info-text">{tour.distanceToSea}</p>
                  <span className="card__hero-point"> · </span>
                  <button
                    type="button"
                    className="card__hero-info-link"
                    onClick={handleShowOnMap}
                  >
                    Показать на карте
                  </button>
                </div>
                <div className="card__hero-title">
                  <h2 className="card__title">
                    <Link href={`/tours/${tour.tickets[0].tourId}`}>
                      {tour.hotelName ?? tour.title}
                    </Link>
                  </h2>
                  <div className="card__rating">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.86447 1.25482L7.74447 3.01482C7.86447 3.25982 8.18447 3.49482 8.45447 3.53982L10.0495 3.80482C11.0695 3.97482 11.3095 4.71482 10.5745 5.44482L9.33447 6.68482C9.12447 6.89482 9.00947 7.29982 9.07447 7.58982L9.42947 9.12482C9.70947 10.3398 9.06447 10.8098 7.98947 10.1748L6.49447 9.28982C6.22447 9.12982 5.77947 9.12982 5.50447 9.28982L4.00947 10.1748C2.93947 10.8098 2.28947 10.3348 2.56947 9.12482L2.92447 7.58982C2.98947 7.29982 2.87447 6.89482 2.66447 6.68482L1.42447 5.44482C0.694466 4.71482 0.929466 3.97482 1.94947 3.80482L3.54447 3.53982C3.80947 3.49482 4.12947 3.25982 4.24947 3.01482L5.12947 1.25482C5.60947 0.299824 6.38947 0.299824 6.86447 1.25482Z"
                        fill="white"
                      />
                    </svg>
                    <span className="card__rating-value">{tour.rating}</span>
                  </div>
                </div>
              </div>
              <div className="card__like">
                <svg
                  className={`card__like-icon ${isFav ? "active" : ""}`}
                  onClick={() => toggleFavorite(tour)}
                  aria-label={
                    isFav ? "Удалить из избранного" : "Добавить в избранное"
                  }
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605V15.4605Z"
                    stroke="#ADB7C0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          <TourInfo
            description={tour.description}
            reviewsCount={tour.reviewsCount}
          />

          <div className="card__info-footer">
            <div className="card__info-buttons-row">
              <div className="card__info-rating rating">
                <div className="rating__mark">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z"
                      fill="white"
                    />
                    <path
                      d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z"
                      fill="white"
                    />
                  </svg>
                  <span className="rating__value">{tour.likeRating}</span>
                </div>
                <p className="rating__count">{tour.reviewsCount} оценок</p>
              </div>
              {/* <ul className="card__info-buttons">
                <li className="card__info-buttons-el">
                  <TourLink tourId={tour?.tickets[0]?.tourId} className="card__info-button">
                    Об отеле
                  </TourLink>
                </li>
                <li className="card__info-buttons-el">
                  <TourLink tourId={tour?.tickets[0]?.tourId} className="card__info-button">
                    Отзывы
                  </TourLink>
                </li>
                <li className="card__info-buttons-el">
                  <TourLink tourId={tour?.tickets[0]?.tourId} className="card__info-button">
                    Номера
                  </TourLink>
                </li>
                <li className="card__info-buttons-el">
                  <TourLink tourId={tour?.tickets[0]?.tourId} className="card__info-button">
                    Услуги
                  </TourLink>
                </li>
                <li className="card__info-buttons-el">
                  <TourLink tourId={tour?.tickets[0]?.tourId} className="card__info-button">
                    Перелет
                  </TourLink>
                </li>
              </ul> */}
            </div>
            <div className="card__info-price-block">
              <p className="card__price">{tour?.price?.toLocaleString()} ₽</p>
              {Array.isArray(enhancedTickets) && enhancedTickets.length > 0 && (
                <button
                  className={`card__more-btn ${isOpen ? "active" : ""}`}
                  onClick={() => setIsOpen(!isOpen)}
                >
                  <svg
                    className="card__more-btn-icon"
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M2.03996 4.45508L5.29996 7.71508C5.68496 8.10008 6.31496 8.10008 6.69996 7.71508L9.95996 4.45508"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeMiterlimit="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
      {/* Билеты + состояние загрузки перелётов */}
      {Array.isArray(enhancedTickets) && (
        <div className="card__tickets-wrapper">
          <div
            className={`card__tickets-inner${isFlightsLoading ? " card__tickets-inner--blurred" : ""
              }`}
          >
            <TicketsList tickets={enhancedTickets} isOpen={isOpen} tour={tour} />
          </div>
          {isFlightsLoading && (
            <div className="card__tickets-loading-overlay">
              <span className="loader"></span>
            </div>
          )}
        </div>
      )}

      <EntitiesMap
        hotels={mapHotels}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        hoveredHotelId={null}
        onHotelHover={() => { }}
        onHotelClick={() => { }}
      />
    </li>
  );
};
