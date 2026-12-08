"use client";

import React, { useMemo } from "react";
import { Link } from "@/shared/lib/router";
import { TourCardSwiper } from "@/widgets/tour-card-swiper/ui/TourCardSwiper";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import { formatRouteShort } from "@/entities/cruise-card/model/utils";
import styles from "./CruiseCardCompact.module.css";

/**
 * Компактная карточка круиза для главной (слайдер «Лучшие речные и морские круизы»).
 * Геометрия и стили идентичны `entities/tour-card-compact`, но с данными круиза.
 */
export const CruiseCardCompact = ({ cruise }) => {
  const { toggleCruiseFavorite, isCruiseFavorite } = useFavoritesStore();
  const tourFilters = useToursFilterStore((s) => s.filters);

  const detailHref = useMemo(() => {
    if (!cruise?.id) return null;
    const adults = tourFilters?.adults ?? 2;
    const childrenCount = Array.isArray(tourFilters?.children)
      ? tourFilters.children.length
      : 0;
    const qs = new URLSearchParams({
      adults: String(Math.max(1, adults)),
      children: String(Math.max(0, childrenCount)),
    }).toString();
    return `/cruises/${cruise.id}?${qs}`;
  }, [cruise?.id, tourFilters?.adults, tourFilters?.children]);

  if (!cruise) return null;

  const isFav = isCruiseFavorite(cruise.id);

  const typeName = cruise.type?.name || "Круиз";
  const shipName = cruise.ship?.name || "";
  const title =
    formatRouteShort(cruise.routeShort) ||
    cruise.beautifulName ||
    cruise.name ||
    "—";
  const daysText = cruise.days ? `${cruise.days} дн.` : "";
  const nightsText = cruise.nights != null ? `${cruise.nights} ночей` : "";

  const images = (cruise.photos || [])
    .map((p) => (typeof p === "string" ? p : p?.filename))
    .filter(Boolean);

  const price = cruise.min_price_rur ?? cruise.min_price;
  const priceText =
    price != null && Number.isFinite(Number(price))
      ? `от ${Number(price).toLocaleString("ru-RU")} ₽`
      : "";

  const description = cruise.route || cruise.routeShort || cruise.beautifulName || "";

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCruiseFavorite(cruise.id);
  };

  return (
    <article className={styles.card}>
      <div className={styles.swiper}>
        <TourCardSwiper images={images} />
        <button
          type="button"
          className={`${styles.like} ${isFav ? styles.likeActive : ""}`}
          onClick={handleToggleFavorite}
          aria-label={isFav ? "Удалить из избранного" : "Добавить в избранное"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605Z"
              stroke="#ADB7C0"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          <span>{typeName}</span>
          {nightsText ? (
            <>
              <span className={styles.metaDot}>·</span>
              <span>{nightsText}</span>
            </>
          ) : null}
        </div>

        <div className={styles.titleRow}>
          {detailHref ? (
            <Link href={detailHref} className={styles.title}>
              {title}
            </Link>
          ) : (
            <span className={styles.title}>{title}</span>
          )}
          {daysText ? (
            <div className={styles.titleBadge}>
              <span className={styles.titleBadgeValue}>{daysText}</span>
            </div>
          ) : null}
        </div>

        {description ? (
          <p className={styles.description}>{description}</p>
        ) : null}

        <div className={styles.footer}>
          <div className={styles.rating}>
            <span className={styles.ratingValue}>
              {shipName || nightsText || "Круиз"}
            </span>
          </div>
          {priceText ? <p className={styles.price}>{priceText}</p> : null}
        </div>
      </div>
    </article>
  );
};

export default CruiseCardCompact;
