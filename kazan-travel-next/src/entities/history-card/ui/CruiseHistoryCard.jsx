"use client";

import { Link } from '@/shared/lib/router';

import GallerySlider from "./GallerySlider/GallerySlider";
import BackAndForth from "./BackAndForth/BackAndForth";

import styled from "./HistoryCard.module.css";
import cruiseStyled from "./CruiseHistoryCard.module.css";
import Booking from "./Booking/Booking";

function formatDate(dateVal) {
  if (!dateVal) return "";
  const d = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Карточка круиза в истории бронирований.
 * Принимает `order` — объект заявки из API (CruiseOrderSerializer).
 */
const CruiseHistoryCard = ({ status = "active", order, linkTo: linkToProp }) => {
  if (!order) return null;

  const statusStyles = {
    active: styled.active,
    done: styled.done,
    cancelled: styled.cancelled,
  };

  const statusLabels = {
    active: "Активный",
    done: "Завершён",
    cancelled: "Отменён",
  };

  const detail = order.detail || {};
  const ship = order.ship || {};
  const sel = order.selected_cabin || {};
  const images = order.images || [];

  const title = `Круиз · ${detail.beautiful_name || detail.route_short || detail.name || "—"}`;
  const subtitle = order.id
    ? `Бронирование №${order.id} от ${formatDate(order.created_at)}`
    : `Теплоход: ${ship.name || detail.ship_name || "—"}`;
  const rating = detail.days ? `${detail.days} дн.` : "";

  const nightsVal = detail.nights;
  const nights =
    nightsVal != null
      ? `${nightsVal} ${nightsVal === 1 ? "ночь" : nightsVal < 5 ? "ночи" : "ночей"}`
      : "";

  const cabinName = sel.cabin_name || sel.cabin_type_name || "";
  const adultCount = sel.adult_count || 0;
  const footerAccent = [
    cabinName,
    adultCount ? `${adultCount} ${adultCount === 1 ? "взрослый" : "взрослых"}` : "",
  ].filter(Boolean).join(" / ") || "—";

  const linkTo = linkToProp || `/profile/history/cruise/${order.id}`;

  return (
    <article className={styled.card}>
      <Link to={linkTo} className={`${styled.card__body} ${statusStyles[status] || ""}`}>
        <div className={styled.card__slider}>
          <GallerySlider images={images} />
        </div>

        <div className={styled.card__info}>
          <div className={styled.info__header}>
            <div className={styled.header__wrapper}>
              <h3 className={styled.header__subtitle}>{subtitle}</h3>
              <div className={styled.header__titleWrapper}>
                <h2 className={styled.header__title}>{title}</h2>
                {rating && (
                  <div className={`${styled.plate} ${cruiseStyled.durationBadge}`}>
                    <span className={`${styled.plate__text} ${cruiseStyled.durationBadge__text}`}>
                      {rating}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div
              className={`${styled.header__status} ${statusStyles[status] || ""}`}
            >
              {statusLabels[status] || "Неизвестно"}
            </div>
          </div>
          {(detail.date_start || detail.date_end || nights) && (
            <div className={styled.info__body}>
              <BackAndForth
                dateDeparture={detail.date_start}
                dateReturn={detail.date_end}
                nights={nights}
                meal=""
              />
            </div>
          )}
          {footerAccent && (
            <div className={styled.info__footer}>
              <p className={styled.footer__text}>
                Каюта · <span className={styled.footer__accent}>{footerAccent}</span>
              </p>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
};

export default CruiseHistoryCard;
