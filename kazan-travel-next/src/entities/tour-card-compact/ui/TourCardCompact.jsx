"use client";

import React, { useMemo, useState } from "react";
import { Link } from "@/shared/lib/router";
import { TourCardSwiper } from "@/widgets/tour-card-swiper/ui/TourCardSwiper";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";
import EntitiesMap from "@/shared/ui/entities-map";
import { tourToMapHotel } from "@/entities/tour-card/lib/tourToMapHotel";
import styles from "./TourCardCompact.module.css";

const renderTopRatingBadge = (value) => (
  <div className={styles.titleBadge}>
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
    <span className={styles.titleBadgeValue}>{value}</span>
  </div>
);

/**
 * Компактная карточка тура для главной (слайдер «Горящие туры»).
 * Берёт за основу `entities/tour-card`, но без раскрытия билетов и оператора.
 */
export const TourCardCompact = ({ tour }) => {
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const [isMapOpen, setIsMapOpen] = useState(false);

  const mapHotels = useMemo(() => {
    const h = tourToMapHotel(tour);
    return h ? [h] : [];
  }, [tour]);

  if (!tour || Object.keys(tour).length === 0) return null;

  const isFav = isFavorite(tour.id);
  const tourId = tour?.tickets?.[0]?.tourId;
  const detailHref = tourId ? `/tours/${tourId}` : null;

  const handleShowOnMap = () => {
    if (mapHotels.length === 0) return;
    setIsMapOpen(true);
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(tour);
  };

  const priceText =
    typeof tour.price === "number" && Number.isFinite(tour.price)
      ? `${tour.price.toLocaleString("ru-RU")} ₽`
      : tour.price
        ? String(tour.price)
        : "";

  return (
    <article className={styles.card}>
      <div className={styles.swiper}>
        <TourCardSwiper images={tour.images} />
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
          {tour.location ? <span>{tour.location}</span> : null}
          {tour.location && tour.distanceToSea ? (
            <span className={styles.metaDot}>·</span>
          ) : null}
          {tour.distanceToSea ? <span>{tour.distanceToSea}</span> : null}
          {mapHotels.length > 0 ? (
            <>
              <span className={styles.metaDot}>·</span>
              <button
                type="button"
                className={styles.metaLink}
                onClick={handleShowOnMap}
              >
                Показать на карте
              </button>
            </>
          ) : null}
        </div>

        <div className={styles.titleRow}>
          {detailHref ? (
            <Link href={detailHref} className={styles.title}>
              {tour.hotelName ?? tour.title}
            </Link>
          ) : (
            <span className={styles.title}>{tour.hotelName ?? tour.title}</span>
          )}
          {tour.rating ? renderTopRatingBadge(tour.rating) : null}
        </div>

        {tour.description ? (
          <p className={styles.description}>{tour.description}</p>
        ) : null}

        <div className={styles.footer}>
          <div className={styles.rating}>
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
            <span className={styles.ratingValue}>
              {tour.likeRating
                ? Number(tour.likeRating).toFixed(1).replace(".", ",")
                : "—"}
            </span>
          </div>
          {priceText ? <p className={styles.price}>{priceText}</p> : null}
        </div>
      </div>

      <EntitiesMap
        hotels={mapHotels}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        hoveredHotelId={null}
        onHotelHover={() => {}}
        onHotelClick={() => {}}
      />
    </article>
  );
};

export default TourCardCompact;
