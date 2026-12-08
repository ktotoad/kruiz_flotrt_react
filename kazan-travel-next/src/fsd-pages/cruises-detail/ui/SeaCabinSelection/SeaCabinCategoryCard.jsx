"use client";

import { useState, useMemo } from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import Slider from "@/entities/cabin-card/ui/Slider/Slider";
import ModalGallery from "@/shared/ui/ModalGallery";
import { formatPrice, parseDescription, hasDetailedDescription } from "@/entities/cabin-card/model/utils";
import SeaCabinList from "./SeaCabinList";

import styled from "./SeaCabinCategoryCard.module.css";

/** Подпись к цене: состав совпадает с запросом SeaCategoriesV2 (adults/children). */
function seaPriceClarification(adults, children) {
  const a = Math.max(1, Number(adults) || 1);
  const c = Math.max(0, Math.floor(Number(children)) || 0);
  const adultPart = a === 1 ? "1 взрослого" : `${a} взрослых`;
  if (c === 0) {
    return `за ${adultPart} с учётом сборов`;
  }
  const childPart = c === 1 ? "1 ребёнка" : `${c} детей`;
  return `за ${adultPart} и ${childPart} с учётом сборов`;
}

/** Группирует плоский массив URL по 3 штуки в формат { main, thumb1, thumb2 } для DetailHeroGallerySlider */
function toGallerySlides(urls) {
  const slides = [];
  for (let i = 0; i < urls.length; i += 3) {
    slides.push({
      main: urls[i],
      thumb1: urls[i + 1] || undefined,
      thumb2: urls[i + 2] || undefined,
    });
  }
  return slides;
}

const SeaCabinCategoryCard = ({ category, shipCabins, deckSchemeUrl }) => {
  const { selectSeaCategory, selectedCabin, adultCount, seaChildrenCount } =
    useCabinsStore();
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const tariffKeys = Object.keys(category.tariffs || {});
  const [activeTariff, setActiveTariff] = useState(tariffKeys[0] || "BASE");
  const tariff = category.tariffs?.[activeTariff];

  const photos = (category.photos || []).map((p) => p.src).filter(Boolean);
  const gallerySlides = useMemo(() => toGallerySlides(photos), [photos]);
  const hasDescription = Boolean(category.descriptions?.trim());
  const showExpandLink = hasDescription && hasDetailedDescription(category.descriptions);

  const priceWithDues = tariff?.priceWithDues?.rub ?? tariff?.price?.rub;
  const isSelected = selectedCabin?.isSea && selectedCabin?.category_id === category.id;

  const cabinsForCategory = (shipCabins || []).filter(
    (c) => c.typeId === category.id,
  );
  const hasCabins = cabinsForCategory.length > 0;

  const handleToggleCabins = () => {
    setIsExpanded((prev) => !prev);
  };

  const handleQuickSelect = () => {
    selectSeaCategory(category, activeTariff);
    document.getElementById("cruise-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <li className={styled.card}>
      <div className={styled.card__body}>
        <div className={styled.card__info}>
          <div className={styled.card__title_row}>
            <h3 className={styled.card__title}>{category.friendlyName}</h3>
            <span className={styled.card__code}>{category.title}</span>
          </div>

          <div className={styled.card__meta}>
            {category.cabinArea > 0 && (
              <span className={styled.card__meta_item}>
                {category.cabinArea} м²
              </span>
            )}
            {category.placesTotal > 0 && (
              <span className={styled.card__meta_item}>
                до {category.placesTotal} чел.
              </span>
            )}
            {category.decks?.length > 0 && (
              <span className={styled.card__meta_item}>
                {category.decks.map((d) => d.shortName || d.name).join(", ")}
              </span>
            )}
          </div>

          {hasDescription && (
            <div className={styled.card__description_wrap}>
              <p className={styled.card__description}>
                {parseDescription(category.descriptions)}
                {showExpandLink && (
                  <>
                    {" "}
                    <button
                      type="button"
                      className={styled.card__description_link}
                      onClick={() => setShowFullDescription((prev) => !prev)}
                    >
                      {showFullDescription ? "Свернуть" : "Подробное описание"}
                    </button>
                  </>
                )}
              </p>
              {showExpandLink && showFullDescription && (
                <div className={styled.card__description_full}>
                  <div
                    className={styled.card__description_full_content}
                    dangerouslySetInnerHTML={{ __html: category.descriptions }}
                  />
                </div>
              )}
            </div>
          )}

          {category.servicesOnCabins?.length > 0 && (
            <div className={styled.amenities}>
              {category.servicesOnCabins.map((svc) => (
                <div key={svc.id} className={styled.amenity} title={svc.title}>
                  {svc.icon && (
                    <span
                      className={styled.amenity__icon}
                      dangerouslySetInnerHTML={{ __html: svc.icon }}
                    />
                  )}
                  <span>{svc.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styled.card__slider}>
          {photos.length > 0 && (
            <>
              <Slider cabinImages={photos} />
              <button
                type="button"
                className={styled.photos_link}
                onClick={() => setGalleryOpen(true)}
              >
                Фото каюты ({photos.length})
              </button>
            </>
          )}
        </div>
      </div>

      {tariffKeys.length > 1 && (
        <div className={styled.tariffs}>
          {tariffKeys.map((key) => {
            const t = category.tariffs[key];
            return (
              <button
                key={key}
                type="button"
                className={`${styled.tariff_tab} ${key === activeTariff ? styled.tariff_tab_active : ""}`}
                onClick={() => setActiveTariff(key)}
              >
                <span className={styled.tariff_tab_name}>{t.name_ru || key}</span>
                <span className={styled.tariff_tab_price}>
                  {formatPrice(t.priceWithDues?.rub ?? t.price?.rub)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className={styled.card__footer}>
        <div className={styled.footer__price}>
          <p className={styled.price}>
            от{" "}
            <span className={styled.price__value}>
              {formatPrice(priceWithDues)}
            </span>
          </p>
          <p className={styled.clarification}>
            {seaPriceClarification(adultCount, seaChildrenCount)}
          </p>
          {tariff?.name_ru && (
            <p className={styled.tariff_name}>{tariff.name_ru}</p>
          )}
        </div>
        <div className={styled.footer__actions}>
          {hasCabins && (
            <button
              type="button"
              className={`${styled.btn_cabins} ${isExpanded ? styled.btn_cabins_open : ""}`}
              onClick={handleToggleCabins}
            >
              {isExpanded ? "Скрыть каюты" : `Показать каюты (${cabinsForCategory.length})`}
            </button>
          )}
          <button
            type="button"
            className={`${styled.btn_select} ${isSelected ? styled.btn_selected : ""}`}
            onClick={handleQuickSelect}
          >
            {isSelected ? "Выбрано ✓" : "Выбрать"}
          </button>
        </div>
      </div>

      {isExpanded && (
        <SeaCabinList
          category={category}
          tariffKey={activeTariff}
          shipCabins={shipCabins}
          deckSchemeUrl={deckSchemeUrl}
        />
      )}

      <ModalGallery
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        title={`${category.friendlyName} (${category.title})`}
        description={parseDescription(category.descriptions || "")}
        images={gallerySlides}
      />
    </li>
  );
};

export default SeaCabinCategoryCard;
