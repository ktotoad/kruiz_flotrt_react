"use client";

import {Link} from '@/shared/lib/router';
import { TourCardSwiper } from "@/widgets/tour-card-swiper/ui/TourCardSwiper";
import BackAndForth from "./BackAndForth/BackAndForth";
import { formatRouteShort } from "../model/utils";
import styled from "./CruiseCard.module.css";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";

const CruiseCard = ({ cruise }) => {
  const { toggleCruiseFavorite, isCruiseFavorite } = useFavoritesStore();
  const tourFilters = useToursFilterStore((s) => s.filters);
  if (!cruise) return null;
  
  const typeName = cruise.type?.name || "Круиз";
  const title =  formatRouteShort(cruise.routeShort) || cruise.beautifulName || cruise.name || "—";
  const shipName = cruise.ship?.name || "—";
  const price = cruise.min_price_rur ?? cruise.min_price;
  const priceStr = price != null ? `от ${Number(price).toLocaleString("ru-RU")} ₽` : "";
  const images = (cruise.photos || []).map((p) => (typeof p === "string" ? p : p.filename)).filter(Boolean);
  const isFav = isCruiseFavorite(cruise.id);

  const adults = tourFilters?.adults ?? 2;
  const childrenCount = Array.isArray(tourFilters?.children)
    ? tourFilters.children.length
    : 0;
  const cruiseDetailQuery = new URLSearchParams({
    adults: String(Math.max(1, adults)),
    children: String(Math.max(0, childrenCount)),
  }).toString();

  return (
    <li className={styled.cards__list_el + " " + styled.card}>
      <article className={styled.card__wrapper}>
        <TourCardSwiper images={images} className={styled.card__swiper_wrapper} />

        <div className={styled.card__info}>
          <div className={styled.card__info_header}>
            <div className={styled.card__info_wrapper}>
              <div className={styled.card__hero}>
                <div className={styled.card__hero_info}>
                  <p className={styled.card__hero_info_text}>{typeName}</p>
                  {cruise.routeShort && (
                    <>
                      <span className={styled.card__hero_point}>  </span>
                      {/* <p className={styled.card__hero_info_text}>{cruise.routeShort}</p> */}
                    </>
                  )}
                </div>
                <div className={styled.card__hero_title}>
                  <div className={styled.card__title}>{title}</div>
                  <div className={styled.card__rating}>
                    <span className={styled.card__rating_value}>
                      {cruise.days ? `${cruise.days} дн.` : ""}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styled.card__like}>
                <svg
                  className={`${styled.card__like_icon} ${isFav ? styled.active : ""}`}
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  onClick={(e) => {
                    console.log("clicked");
                    e.stopPropagation();
                    toggleCruiseFavorite(cruise.id);
                  }}
                  aria-label={isFav ? "Удалить из избранного" : "Добавить в избранное"}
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
          <div className={styled.card__info_body}>
            <BackAndForth
              route={cruise.route}
              days={cruise.days}
              nights={cruise.nights}
              freeCabins={cruise.freeCabins}
              dateStart={cruise.dateStart}
              dateEnd={cruise.dateEnd}
            />
            <Link
              to={`/cruises/${cruise.id}?${cruiseDetailQuery}`}
              className={styled.card__button}
            >
              Выбрать
            </Link>
          </div>
          <div className={styled.card__info_footer}>
            <div className={styled.card__info_row}>
              <div className={styled.card__info_steamship_plate}>
                <svg
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                  xmlnsXlink="http://www.w3.org/1999/xlink"
                  width="20.000000"
                  height="20.000000"
                  fill="none"
                >
                  <rect
                    id="cruise 1"
                    width="20.000000"
                    height="20.000000"
                    x="0.000000"
                    y="0.000000"
                    fill="rgb(255,255,255)"
                    fillOpacity="0"
                  />
                  <path
                    id="Vector"
                    d="M10.0168 4.239L12.5031 4.239L12.5031 3.91566C12.5031 2.89011 11.6687 2.05566 10.6431 2.05566L9.35756 2.05566C8.332 2.05566 7.49756 2.89011 7.49756 3.91566L7.49756 4.239L10.0168 4.239Z"
                    opacity="0.400000006"
                    fill="rgb(33,42,51)"
                    fillRule="nonzero"
                  />
                  <path
                    id="Vector"
                    d="M10.1265 7.34703L16.1024 8.90851L16.1024 6.56852C16.1024 5.28222 15.0594 4.23926 13.7731 4.23926L6.22721 4.23926C4.94091 4.23926 3.89795 5.28222 3.89795 6.56852L3.89795 8.90851L9.87388 7.34703C9.95647 7.32555 10.0439 7.32555 10.1265 7.34703Z"
                    fill="rgb(33,42,51)"
                    fillRule="nonzero"
                  />
                  <path
                    id="Vector"
                    d="M18.1082 10.9774C17.9389 10.6493 17.637 10.4074 17.2796 10.3141L16.1022 10.0063L10.1263 8.44482C10.0437 8.42334 9.95667 8.42334 9.87408 8.44482L3.89815 10.0063L2.72074 10.3141C2.36333 10.4074 2.06148 10.6493 1.89222 10.9774C1.72296 11.3056 1.70111 11.6919 1.83259 12.037L3.51852 16.4722C3.80037 16.3641 4.15 16.2796 4.65444 16.2796C5.44 16.2796 5.85111 16.4841 6.2137 16.6648C6.52852 16.8215 6.77704 16.9452 7.32778 16.9452C7.87852 16.9452 8.12704 16.8215 8.44185 16.6648C8.80445 16.4845 9.21519 16.2796 10.0007 16.2796C10.7863 16.2796 11.1974 16.4841 11.5596 16.6648C11.8744 16.8215 12.123 16.9452 12.6737 16.9452C13.2244 16.9452 13.473 16.8215 13.7878 16.6648C14.1504 16.4845 14.5611 16.2796 15.3467 16.2796C15.8511 16.2796 16.2007 16.3641 16.4826 16.4722L18.1685 12.037C18.2996 11.6919 18.2778 11.3056 18.1085 10.9774L18.1082 10.9774Z"
                    opacity="0.400000006"
                    fill="rgb(33,42,51)"
                    fillRule="nonzero"
                  />
                  <path
                    id="Vector"
                    d="M18.0191 16.9458C17.4684 16.9458 17.2198 16.8221 16.905 16.6655C16.775 16.6006 16.6391 16.5332 16.4817 16.4729C16.1998 16.3647 15.8502 16.2803 15.3458 16.2803C14.5602 16.2803 14.1491 16.4847 13.7869 16.6655C13.4721 16.8221 13.2235 16.9458 12.6728 16.9458C12.1221 16.9458 11.8735 16.8221 11.5587 16.6655C11.1961 16.4851 10.7854 16.2803 9.99985 16.2803C9.21429 16.2803 8.80318 16.4847 8.44096 16.6655C8.12614 16.8221 7.87762 16.9458 7.32688 16.9458C6.77614 16.9458 6.52725 16.8221 6.21281 16.6655C5.85022 16.4851 5.43948 16.2803 4.65355 16.2803C4.14911 16.2803 3.79948 16.3647 3.51762 16.4729C3.36059 16.5332 3.22429 16.601 3.09429 16.6655C2.77948 16.8221 2.53096 16.9458 1.98022 16.9458C1.70466 16.9458 1.48096 17.1692 1.48096 17.4451C1.48096 17.721 1.70429 17.9443 1.98022 17.9443C2.76577 17.9443 3.17688 17.7399 3.5391 17.5592C3.85392 17.4025 4.10244 17.2788 4.65318 17.2788C5.20392 17.2788 5.45281 17.4025 5.76725 17.5592C6.12985 17.7395 6.54059 17.9443 7.32651 17.9443C8.11244 17.9443 8.52318 17.7399 8.8854 17.5592C9.20022 17.4025 9.44873 17.2788 9.99948 17.2788C10.5502 17.2788 10.7987 17.4025 11.1135 17.5592C11.4761 17.7395 11.8869 17.9443 12.6724 17.9443C13.458 17.9443 13.8691 17.7399 14.2313 17.5592C14.5461 17.4025 14.7947 17.2788 15.3454 17.2788C15.8961 17.2788 16.1447 17.4025 16.4595 17.5592C16.8221 17.7395 17.2328 17.9443 18.0184 17.9443C18.2939 17.9443 18.5176 17.721 18.5176 17.4451C18.5176 17.1692 18.2943 16.9458 18.0184 16.9458L18.0191 16.9458Z"
                    fill="rgb(33,42,51)"
                    fillRule="nonzero"
                  />
                  <path
                    id="Vector"
                    d="M5.6379 12.9642L10.0001 11.8246L14.3623 12.9642C14.4046 12.9753 14.4472 12.9805 14.489 12.9805C14.7105 12.9805 14.9131 12.832 14.9716 12.6075C15.0412 12.3409 14.8816 12.0683 14.6149 11.9983L10.1264 10.8257C10.0438 10.8042 9.95679 10.8042 9.8742 10.8257L5.38568 11.9983C5.11901 12.0679 4.95938 12.3405 5.02901 12.6075C5.09864 12.8746 5.37086 13.0338 5.6379 12.9642Z"
                    fill="rgb(33,42,51)"
                    fillRule="nonzero"
                  />
                </svg>

                <span className={styled.card__info_steamship_name}>{shipName}</span>
              </div>
              <div className={styled.card__info_rating + " " + styled.rating}>
                {cruise.nights != null && (
                  <div className={styled.rating__mark}>
                    <span className={styled.rating__value}>{cruise.nights} ночей</span>
                  </div>
                )}
              </div>
            </div>
            <div className={styled.card__info_price_block}>
              <p className={styled.card__price}>{priceStr || "—"}</p>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
};

export default CruiseCard;
