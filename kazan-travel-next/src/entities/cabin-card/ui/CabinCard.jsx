"use client";

import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import {
  parseDescription,
  formatPrice,
  hasDetailedDescription,
} from "../model/utils.js";

import InfoDetails from "./InfoDetails/InfoDetails";
import Slider from "./Slider/Slider";
import Details from "./Details/Details";
import { ShowAllDetails, CloseAllDetails } from "./icons.jsx";
import MobileDropdown from "@/shared/ui/mobile-dropdown";

import styled from "./CabinCard.module.css";

const CabinCard = ({ typeId, shipCabinTypes }) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { cabinsData } = useCabinsStore();
  const [isOpen, setOpen] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const cabinType = cabinsData?.prices[typeId];
  const shipCabinType = shipCabinTypes?.find((ct) => ct.id == typeId);
  const cabinPhotos = shipCabinType?.photos;
  const cabinList = Object.values(cabinsData?.cabins || {}).filter(
    (cabin) => cabin.type_id == typeId,
  );
  const cabinListAvailable = cabinList.filter((c) => c.status === 0);

  const hasDescription = Boolean(cabinType?.type_description?.trim());
  const showExpandLink =
    hasDescription && hasDetailedDescription(cabinType.type_description);

  const toggleOpen = () => setOpen((prev) => !prev);
  const toggleFullDescription = () => {
    setShowFullDescription((prev) => !prev);
  };

  if (cabinListAvailable?.length === 0) return;

  return (
    <li className={styled.cabin}>
      <article className={styled.card}>
        <div className={styled.card__body}>
          <div className={styled.card__info}>
            <h3 className={styled.card__title}>{cabinType?.type_name}</h3>
            {hasDescription && (
              <>
                <div className={styled.card__description_wrap}>
                  <p className={styled.card__description}>
                    {parseDescription(cabinType.type_description)}
                    {showExpandLink && (
                      <>
                        {" "}
                        <button
                          type="button"
                          className={styled.card__description_link}
                          onClick={toggleFullDescription}
                        >
                          {showFullDescription
                            ? "Свернуть"
                            : "Подробное описание"}
                        </button>
                      </>
                    )}
                  </p>
                  {!isMobile && showExpandLink && showFullDescription && (
                    <div className={styled.card__description_full}>
                      <div
                        className={styled.card__description_full_content}
                        dangerouslySetInnerHTML={{
                          __html: cabinType.type_description,
                        }}
                      />
                    </div>
                  )}
                </div>
                <MobileDropdown
                  isOpen={showFullDescription}
                  onClose={() => {
                    setShowFullDescription(false);
                  }}
                >
                  <div className={styled.card__description_wrap}>
                    <p className={styled.card__description}>
                      {parseDescription(cabinType.type_description)}
                    </p>

                    <div className={styled.card__description_full}>
                      <div
                        className={styled.card__description_full_content}
                        dangerouslySetInnerHTML={{
                          __html: cabinType.type_description,
                        }}
                      />
                    </div>
                  </div>
                </MobileDropdown>
              </>
            )}
            <InfoDetails />
          </div>
          <Slider className={styled.card__slider} cabinImages={cabinPhotos} />
        </div>
        <div className={styled.card__footer}>
          <div className={styled.footer__price}>
            <p className={styled.price}>
              от{" "}
              <span className={styled.price__value}>
                {formatPrice(cabinType?.prices?.main_bottom_currencies?.rub)}
              </span>
            </p>
            <p className={styled.clarification}>от 1 человека</p>
          </div>
          <button
            className={`${styled.btn_show_all} ${isOpen ? styled.open : ""}`}
            onClick={toggleOpen}
          >
            {isOpen ? <CloseAllDetails /> : <ShowAllDetails />}
            Показать {cabinListAvailable.length} каюты
          </button>
        </div>
      </article>
      {isOpen && <Details cabins={cabinListAvailable} />}
    </li>
  );
};

export default CabinCard;
