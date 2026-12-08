import { Link } from "react-router-dom";

import GallerySlider from "./GallerySlider/GallerySlider";
import BackAndForth from "./BackAndForth/BackAndForth";
import TourOperator from "./TourOperator/TourOperator";

import styled from "./HistoryCard.module.css";
import Booking from "./Booking/Booking";
import {
  getHistoryStatusLabel,
  getHistoryStatusVisualKey,
} from "../lib/orderHistoryStatus";

/** Лого туроператора по имени (как в profile-selected-card TourCard). */
function operatorLogoByName(name) {
  const n = String(name || "").toLowerCase();
  if (n.includes("pegas")) return "/assets/img/tours/pegastouristik_logo.png";
  if (n.includes("coral")) return "/assets/img/tours/coraltravel_logo.svg";
  if (n.includes("funsun") || n.includes("fun") || n.includes("sun"))
    return "/assets/img/tours/funsun_logo.svg";
  return "/assets/img/tours/coraltravel_logo.svg";
}

function formatDate(dateVal) {
  if (!dateVal) return "";
  const d = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
}

const HistoryCard = (props) => {
  const { type, order } = props;

  const statusKey = getHistoryStatusVisualKey(order?.status);
  const statusLabel = getHistoryStatusLabel(order?.status);

  const statusStyles = {
    active: styled.active,
    done: styled.done,
    cancelled: styled.cancelled,
  };

  const d = order?.detail;
  const hotelName = d?.hotel?.name ?? d?.hotel_name ?? "—";
  const rating = d?.hotel_rating ?? d?.hotel?.rating ?? "5";
  const subtitle = order
    ? `Бронирование №${order.id} от ${formatDate(order.created_at)}`
    : "Бронирование №2345789 от 14 дек 2025";
  const title = order ? `${type} · ${hotelName}` : `${type} · Voyage Belek Golf & Spa Hotel`;

  const operatorName =
    d?.operator == null
      ? ""
      : typeof d.operator === "string"
        ? d.operator
        : d.operator?.name ?? "";
  const operatorLogo =
    d?.operator != null && typeof d.operator === "object" && d.operator?.logo
      ? d.operator.logo
      : operatorLogoByName(operatorName);

  const nights =
    d?.nights != null
      ? `${d.nights} ${d.nights === 1 ? "ночь" : d.nights < 5 ? "ночи" : "ночей"}`
      : "7 ночей";
  const mealStr =
    d?.meal == null
      ? "Без питания"
      : typeof d.meal === "string"
        ? d.meal
        : d.meal?.name ?? d.meal?.title ?? "Без питания";
  const roomStr = [d?.room_type, d?.placement].filter(Boolean).join(" ");
  const adults = order?.travelers?.length ?? 2;
  const footerAccent = order
    ? [roomStr, `${adults} ${adults === 1 ? "взрослый" : "взрослых"}`].filter(Boolean).join(" / ") || "—"
    : "STD Room Without Air Conditioner 30 / 2 взрослых";

  const linkTo = `/profile/history/${order.id}/`;

  return (
    <article className={styled.card}>
      <Link to={linkTo} className={`${styled.card__body} ${statusStyles[statusKey] || ""}`}>
        <div className={styled.card__slider}>
          <GallerySlider />
        </div>

        <div className={styled.card__info}>
          <div className={styled.info__header}>
            <div className={styled.header__wrapper}>
              <h3 className={styled.header__subtitle}>{subtitle}</h3>
              <div className={styled.header__titleWrapper}>
                <h2 className={styled.header__title}>{title}</h2>
                <div className={styled.plate}>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.86447 1.25531L7.74447 3.01531C7.86447 3.26031 8.18447 3.49531 8.45447 3.54031L10.0495 3.80531C11.0695 3.97531 11.3095 4.71531 10.5745 5.44531L9.33447 6.68531C9.12447 6.89531 9.00947 7.30031 9.07447 7.59031L9.42947 9.12531C9.70947 10.3403 9.06447 10.8103 7.98947 10.1753L6.49447 9.29031C6.22447 9.13031 5.77947 9.13031 5.50447 9.29031L4.00947 10.1753C2.93947 10.8103 2.28947 10.3353 2.56947 9.12531L2.92447 7.59031C2.98947 7.30031 2.87447 6.89531 2.66447 6.68531L1.42447 5.44531C0.694466 4.71531 0.929466 3.97531 1.94947 3.80531L3.54447 3.54031C3.80947 3.49531 4.12947 3.26031 4.24947 3.01531L5.12947 1.25531C5.60947 0.300313 6.38947 0.300313 6.86447 1.25531Z"
                      fill="white"
                    />
                  </svg>
                  <span className={styled.plate__text}>{String(rating)}</span>
                </div>
              </div>
            </div>
            <div
              className={`${styled.header__status} ${statusStyles[statusKey] || ""}`}
            >
              {statusLabel}
            </div>
          </div>
          <div className={styled.info__body}>
            <BackAndForth
              dateDeparture={order?.date_departure}
              dateReturn={order?.date_return}
              nights={nights}
              meal={mealStr}
            />
            <TourOperator operatorName={operatorName || "Туроператор"} operatorLogo={operatorLogo} />
          </div>
          <div className={styled.info__footer}>
            <p className={styled.footer__text}>
              Номер · <span className={styled.footer__accent}>{footerAccent}</span>
            </p>
          </div>
        </div>
      </Link>
      {statusKey === "active" && <Booking />}
    </article>
  );
};

export default HistoryCard;
