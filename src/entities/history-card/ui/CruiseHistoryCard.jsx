import { Link } from "react-router-dom";

import GallerySlider from "./GallerySlider/GallerySlider";
import BackAndForth from "./BackAndForth/BackAndForth";

import styled from "./HistoryCard.module.css";
import cruiseStyled from "./CruiseHistoryCard.module.css";
import Booking from "./Booking/Booking";
import { buildCruiseOrderFields } from "../lib/cruiseOrderFields";
import {
  getHistoryStatusLabel,
  getHistoryStatusVisualKey,
} from "../lib/orderHistoryStatus";

/**
 * Карточка круиза на странице истории бронирований (/profile/history).
 * Статус бейджа берётся из order.status (не из свёрнутого «active»).
 */
const CruiseHistoryCard = ({ order, linkTo: linkToProp }) => {
  const fields = buildCruiseOrderFields(order);
  if (!fields) return null;

  const { detail, images, title, subtitle, rating, nights, footerAccent } = fields;

  const statusKey = getHistoryStatusVisualKey(order?.status);
  const statusLabel = getHistoryStatusLabel(order?.status);

  const statusStyles = {
    active: styled.active,
    done: styled.done,
    cancelled: styled.cancelled,
  };

  const linkTo = linkToProp || `/profile/history/cruise/${order.id}`;

  const bodyClass = [styled.card__body, statusStyles[statusKey] || ""]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={styled.card}>
      <Link to={linkTo} className={bodyClass}>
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
              className={`${styled.header__status} ${statusStyles[statusKey] || ""}`}
            >
              {statusLabel}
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
      {statusKey === "active" && <Booking />}
    </article>
  );
};

export default CruiseHistoryCard;
