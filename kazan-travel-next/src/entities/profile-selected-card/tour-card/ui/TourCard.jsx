"use client";

import React, { useState, useEffect } from "react";
import { Link } from '@/shared/lib/router';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TourCardSwiper } from "@/widgets/tour-card-swiper/ui/TourCardSwiper";
import TourInfo from "./TourInfo"; // Вынесенный блок с инфо
import TourTicket from "@/entities/tour-ticket/ui/TourTicket";
import { deleteTourOrder } from "@/shared/api/orderApi";
import "./TourCard.css";

/** Лого туроператора по имени (как в Cards.jsx на /tours). */
function operatorLogoByName(name) {
  const n = String(name || "").toLowerCase();
  if (n.includes("pegas")) return "/assets/img/tours/pegastouristik_logo.png";
  if (n.includes("coral")) return "/assets/img/tours/coraltravel_logo.svg";
  if (n.includes("funsun") || n.includes("fun") || n.includes("sun"))
    return "/assets/img/tours/funsun_logo.svg";
  return "/assets/img/tours/coraltravel_logo.svg";
}

const tourTicketMock = {
  tourId: 12345,
  operatorName: "Pegas Touristik",
  operatorLogo: "/assets/img/tours/pegastouristik_logo.png",

  outboundFlight: {
    label: "Вылет · Чартер",
    airlineName: "Southwind",
    airlineLogo: "	https://tourvisor.ru/pics/aircompany/2S.svg",
    code: "SU-1234",
  },
  returnFlight: {
    label: "Обратно · Чартер",
    airlineName: "Southwind",
    airlineLogo: "https://tourvisor.ru/pics/aircompany/2S.svg",
    code: "TK-5678",
  },

  nights: "9 ночей",
  date: "18 фев",

  meal: "All Inclusive",
  roomName: "Superior Room",
  placement: "DBL",
  adults: 2,
  childs: 1,

  flightNights: 1, // ночь в дороге
  fuelCharge: 8500,
  currency: "₽",
  isPromo: true,

  price: 185000,
};

/**
 * Собирает объект билета для TourTicket из заявки (order) API.
 * Сегменты перелёта (flight_item.backward) идут по position: сначала туда, потом обратно.
 * Первый по position — перелёт туда, последний — обратно.
 */
function buildTicketFromOrder(order) {
  if (!order) return null;
  const d = order.detail;
  const flight = order.flight_item;
  console.log(flight)
  const rawSegments = flight?.backward ?? [];
  const segments = rawSegments.slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const outboundSegment = segments[0];
  const returnSegment = segments.length > 1 ? segments[segments.length - 1] : segments[0];

  const mealStr =
    d?.meal == null
      ? ""
      : typeof d.meal === "string"
        ? d.meal
        : d.meal?.name ?? d.meal?.title ?? "";
  const operatorName =
    d?.operator == null
      ? ""
      : typeof d.operator === "string"
        ? d.operator
        : d.operator?.name ?? "";
  const operatorLogo =
    d?.operator != null && typeof d.operator === "object" && d.operator?.logo
      ? d.operator.logo
      : operatorLogoByName(operatorName) || "/assets/img/tours/coraltravel_logo.svg";

  const formatDate = (dateVal) => {
    if (!dateVal) return "";
    const date = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
    });
  };

  const formatDateShort = (dateVal) => {
    if (!dateVal) return "";
    const date = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const nightsStr =
    d?.nights != null ? `${d.nights} ${d.nights === 1 ? "ночь" : d.nights < 5 ? "ночи" : "ночей"}` : "";

  return {
    tourId: order.tour_id,
    operatorName: operatorName || "Туроператор",
    operatorLogo,

    outboundFlight: {
      label: outboundSegment?.departure_date
        ? outboundSegment.departure_date
        : flight?.date_forward
          ? formatDate(flight.date_forward)
          : "",
      airlineName: outboundSegment?.company_name ?? "—",
      airlineLogo: outboundSegment?.company_logo || "/assets/img/tours/airline-placeholder.svg",
      code: outboundSegment?.flight_number ?? "",
    },
    returnFlight: {
      label: returnSegment?.departure_date
        ? returnSegment.departure_date
        : flight?.date_backward
          ? formatDate(flight.date_backward)
          : "",
      airlineName: returnSegment?.company_name ?? "—",
      airlineLogo: returnSegment?.company_logo || "/assets/img/tours/airline-placeholder.svg",
      code: returnSegment?.flight_number ?? "",
    },

    nights: nightsStr,
    date: formatDate(d?.date ?? order.date_departure),

    meal: mealStr || "—",
    roomName: d?.room_type ?? "",
    placement: d?.placement ?? "",
    adults: d?.adults ?? 0,
    childs: d?.childs ?? 0,

    flightNights: d?.flight_nights ?? 0,
    fuelCharge: d?.fuel_charge ?? flight?.fuel_charge ?? 0,
    currency: d?.currency === "RUB" ? "₽" : d?.currency ?? "₽",
    isPromo: d?.is_promo ?? false,

    price: d?.price ?? flight?.price ?? 0,
  };
}

const DEFAULT_IMAGES = [
  "//static.tourvisor.ru/hotel_pics/verybig/4/kemper-dinara-garden-102601436.jpg",
  "//static.tourvisor.ru/hotel_pics/verybig/4/kemper-dinara-garden-102601436.jpg",
  "//static.tourvisor.ru/hotel_pics/verybig/4/kemper-dinara-garden-102601436.jpg",
  "//static.tourvisor.ru/hotel_pics/verybig/4/kemper-dinara-garden-102601436.jpg",
];

export const TourCard = ({ tour, order, process = true }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const queryClient = useQueryClient();
  const tourId = order?.tour_id ?? tour?.tickets?.[0]?.tourId;
  const checkoutTo = order?.id ? `/profile/checkout/${order.id}` : "/profile";

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteTourOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tourOrders"] });
    },
    onError: (err) => {
      setDeleteError(err.message || "Не удалось удалить заявку");
    },
  });

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!order?.id) return;
    setDeleteError(null);
    deleteMutation.mutate(order.id);
  };

  const pictures = order?.detail?.pictures;
  const pictureUrl = order?.detail?.picture?.trim();
  const images =
    Array.isArray(pictures) && pictures.length > 0
      ? pictures.filter(Boolean)
      : pictureUrl
        ? [pictureUrl]
        : DEFAULT_IMAGES;

  const ticket = order ? (buildTicketFromOrder(order) ?? tourTicketMock) : tourTicketMock;

  const description =
    order?.detail?.hotel_description?.trim() ||
    "К услугам гостей 5-звездочного курортного отеля «все включено» Voyage Belek частный пляж на Средиземном море. К услугам гостей роскошный спа-салон, 8 ресторанов и бесплатный Wi-Fi на всей территории отеля. Во всех номерах спа-отеля Voyage Belek Golf есть меблированный балкон с видом на сад или Средиземное море. В каждом номере есть собственная ванная комната и телевизор с плоским экраном и спутниковыми каналами.";

  return (
    <li className="cards__list-el card">
      <article className="card__wrapper">
        <TourCardSwiper images={images} />

        <div className="card__info">
          <div className="card__info-header">
            <div className="card__info-wrapper">
              <div className="card__hero">
                <div className="card__hero-info">
                  <p className="card__hero-info-text">
                    {[order?.detail?.hotel_sub_region_name, order?.detail?.hotel_region_name]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                  {order?.detail?.hotel?.seaDistance != null ? (
                    <>
                      <span className="card__hero-point"> · </span>
                      <p className="card__hero-info-text">
                        {order.detail.hotel.seaDistance} м до моря
                      </p>
                    </>
                  ) : null}
                  <span className="card__hero-point"> · </span>
                  <a href="#" className="card__hero-info-link">
                    Показать на карте
                  </a>
                </div>
                <div className="card__hero-title">
                  <h2 className="card__title">
                    {order?.detail?.hotel.name}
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
                    <span className="card__rating-value">
                      {order?.detail?.hotel_rating ?? "—"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="card__controls">
                {order?.id && (
                  <button
                    type="button"
                    className="card__delete"
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    aria-label="Удалить тур из сохранённых"
                    title="Удалить из сохранённых"
                  >
                    <svg
                      viewBox="0 0 18 18"
                      xmlns="http://www.w3.org/2000/svg"
                      xmlnsXlink="http://www.w3.org/1999/xlink"
                      width="18.000000"
                      height="18.000000"
                      fill="none"
                      customFrame="#000000"
                    >
                      <rect
                        id="X"
                        width="18.000000"
                        height="18.000000"
                        x="0.000000"
                        y="0.000000"
                        fill="rgb(255,255,255)"
                        fillOpacity="0"
                      />
                      <g id="X">
                        <path id="Vector" />
                        <path
                          id="Vector"
                          d="M14.0625 3.9375L3.9375 14.0625"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.000000"
                        />
                        <path
                          id="Vector"
                          d="M14.0625 14.0625L3.9375 3.9375"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.000000"
                        />
                      </g>
                    </svg>
                  </button>
                )}
                {deleteError && (
                  <span className="card__delete-error" style={{ color: "#e03a3a", fontSize: "12px" }}>
                    {deleteError}
                  </span>
                )}
                {/* <svg
                  className="card__like-icon"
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
                </svg> */}
              </div>
            </div>
          </div>

          <TourInfo description={description} reviewsCount="705" />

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
                  <span className="rating__value">8,2</span>
                </div>
                <p className="rating__count">705 оценок</p>
              </div>
              <ul className="card__info-buttons">
                <li className="card__info-buttons-el">
                  <a
                    className="card__info-button"
                    href={tourId != null ? `/tours/${tourId}` : "#"}
                  >
                    Об отеле
                  </a>
                </li>
                <li className="card__info-buttons-el">
                  <a
                    className="card__info-button"
                    href={tourId != null ? `/tours/${tourId}` : "#"}
                  >
                    Отзывы
                  </a>
                </li>
                <li className="card__info-buttons-el">
                  <a
                    className="card__info-button"
                    href={tourId != null ? `/tours/${tourId}` : "#"}
                  >
                    Номера
                  </a>
                </li>
                <li className="card__info-buttons-el">
                  <a
                    className="card__info-button"
                    href={tourId != null ? `/tours/${tourId}` : "#"}
                  >
                    Услуги
                  </a>
                </li>
                <li className="card__info-buttons-el">
                  <a
                    className="card__info-button"
                    href={tourId != null ? `/tours/${tourId}` : "#"}
                  >
                    Перелет
                  </a>
                </li>
              </ul>
            </div>
            <div className="card__info-price-block">
              <p className="card__price">
                {order?.detail?.price != null
                  ? `${order.detail.price.toLocaleString("ru-RU")} ₽`
                  : "72 000 ₽"}
              </p>
            </div>
          </div>
        </div>
      </article>
      <div className="card__footer">
        <TourTicket ticket={ticket} actions={false} />
        <Link
          to={checkoutTo}
          className={`card__button ${process ? "process" : ""}`}
        >
          {process ? "Оформить" : "Продолжить оформление"}
        </Link>
      </div>
    </li>
  );
};
