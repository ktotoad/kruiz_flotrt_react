import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import GallerySlider from "@/entities/history-card/ui/GallerySlider/GallerySlider";
import BackAndForth from "@/entities/history-card/ui/BackAndForth/BackAndForth";
import { buildCruiseOrderFields } from "@/entities/history-card/lib/cruiseOrderFields";
import { deleteCruiseOrder } from "@/shared/api/orderApi";

import historyStyles from "@/entities/history-card/ui/HistoryCard.module.css";
import styled from "./SelectedCruiseCard.module.css";

/** Иконка крестика — как в TourCard (сохранённые туры). */
function DeleteIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M14.0625 3.9375L3.9375 14.0625"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1"
      />
      <path
        d="M14.0625 14.0625L3.9375 3.9375"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1"
      />
    </svg>
  );
}

/** Декоративное «сердце» — как в TourCard. */
function LikeDecorIcon() {
  return (
    <svg
      className={styled.likeIcon}
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605V15.4605Z"
        stroke="#ADB7C0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Карточка круиза для «Мои круизы» (/profile/trips/cruise).
 * Отдельна от CruiseHistoryCard — контент и вёрстку можно менять независимо.
 */
const SelectedCruiseCard = ({
  status = "active",
  order,
  linkTo: linkToProp,
}) => {
  const [deleteError, setDeleteError] = useState(null);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCruiseOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cruiseOrders"] });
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

  const fields = buildCruiseOrderFields(order);
  if (!fields) return null;

  const { detail, images, title, subtitle, rating, nights, footerAccent } = fields;

  const statusStyles = {
    active: historyStyles.active,
    done: historyStyles.done,
    cancelled: historyStyles.cancelled,
  };

  const statusLabels = {
    active: "Активный",
    done: "Завершён",
    cancelled: "Отменён",
  };

  const linkTo = linkToProp || `/profile/cruise-checkout/${order.id}`;

  const bodyClass = [
    historyStyles.card__body,
    styled.body,
    statusStyles[status] || "",
  ]
    .filter(Boolean)
    .join(" ");

  const galleryClass =
    "rounded-[20px] !h-[min(188px,42vw)] min-h-[148px]";

  return (
    <article className={styled.root}>
      <div className={styled.shell}>
        <Link to={linkTo} className={bodyClass}>
          <div className={historyStyles.card__slider}>
            <GallerySlider images={images} className={galleryClass} />
          </div>

          <div className={historyStyles.card__info}>
            <div className={historyStyles.info__header}>
              <div className={historyStyles.header__wrapper}>
                <h3 className={historyStyles.header__subtitle}>{subtitle}</h3>
                <div className={historyStyles.header__titleWrapper}>
                  <h2 className={historyStyles.header__title}>{title}</h2>
                  {rating && (
                    <div className={`${historyStyles.plate} ${styled.durationBadge}`}>
                      <span className={`${historyStyles.plate__text} ${styled.durationBadge__text}`}>
                        {rating}
                      </span>
                    </div>
                  )}
                </div>
              </div>

            </div>
            {(detail.date_start || detail.date_end || nights) && (
              <div className={historyStyles.info__body}>
                <BackAndForth
                  dateDeparture={detail.date_start}
                  dateReturn={detail.date_end}
                  nights={nights}
                  meal=""
                />
              </div>
            )}
            {footerAccent && (
              <div className={historyStyles.info__footer}>
                <p className={historyStyles.footer__text}>
                  Каюта ·{" "}
                  <span className={historyStyles.footer__accent}>{footerAccent}</span>
                </p>
              </div>
            )}
          </div>
        </Link>

        <div className={styled.controls}>
          {order?.id ? (
            <button
              type="button"
              className={styled.deleteBtn}
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              aria-label="Удалить круиз из сохранённых"
              title="Удалить из сохранённых"
            >
              <DeleteIcon />
            </button>
          ) : null}
          {deleteError ? (
            <span className={styled.deleteError}>{deleteError}</span>
          ) : null}
          <LikeDecorIcon />
        </div>
      </div>
    </article>
  );
};

export default SelectedCruiseCard;
