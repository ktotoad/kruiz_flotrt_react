import { useMemo } from "react";
import { useMediaQuery } from 'react-responsive'
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import { formatPrice } from "@/entities/cabin-card/model/utils.js";
import MobileDropdown from '@/shared/ui/mobile-dropdown'

import Slider from "@/entities/cabin-card/ui/Slider/Slider";
import styled from "./CabinSchemeModal.module.css";

const POPUP_WIDTH = 330;
const POPUP_GAP = 12;
const POPUP_HEIGHT_APPROX = 420;
const VIEWPORT_PADDING = 8;

/**
 * Считает left/top для попапа: слева или справа от anchorRect в зависимости от места в viewport.
 */
function getPopupPosition(anchorRect) {
  if (!anchorRect) return { left: 0, top: 0 };
  const placeOnRight =
    anchorRect.right + POPUP_WIDTH + POPUP_GAP <= window.innerWidth;
  const left = placeOnRight
    ? anchorRect.right + POPUP_GAP
    : anchorRect.left - POPUP_WIDTH - POPUP_GAP;
  const top = Math.max(
    VIEWPORT_PADDING,
    Math.min(
      anchorRect.top,
      window.innerHeight - POPUP_HEIGHT_APPROX - VIEWPORT_PADDING
    )
  );
  return { left: Math.max(VIEWPORT_PADDING, left), top };
}

const CabinSchemeModal = ({
  anchorRect,
  cabin,
  shipCabinTypes,
  onClose,
  onAddToCart,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { cabinsData, selectCabin } = useCabinsStore();

  const position = useMemo(() => getPopupPosition(anchorRect), [anchorRect]);
  const typeId = cabin?.type_id;
  const cabinType = cabinsData?.prices[typeId];
  const shipCabinType = shipCabinTypes?.find((ct) => ct.id == typeId);
  const cabinPhotos = shipCabinType?.photos;
  const cabinNumber = cabin?.name ?? cabin?.number ?? null;

  const handleAddToCart = () => {
    if (cabin) {
      selectCabin(cabin);
      onAddToCart?.();
    }
  };
  if (isMobile) return (
    <MobileDropdown isOpen={true} onClose={onClose}>
      <li
        className={styled.cabin}

      >
        <article className={styled.card} style={{ pointerEvents: "auto" }}>
          <div className={styled.card__body}>
            <div className={styled.card__info}>
              <h3 className={styled.card__title}>{cabinType?.type_name}</h3>
              <p className={styled.card__description}>
                {cabinNumber ? `Каюта ${cabinNumber}` : ""}
              </p>
            </div>
            <Slider className={styled.card__slider} cabinImages={cabinPhotos} />
            {cabinType?.type_description && (
              <div
                className={styled.card__description_block}
                dangerouslySetInnerHTML={{ __html: cabinType.type_description }}
              />
            )}
          </div>
          <div className={styled.card__footer}>
            <div className={styled.footer__price}>
              <p className={styled.price}>
                от{" "}
                <span className={styled.price__value}>
                  {formatPrice(cabinType?.prices?.main_bottom_currencies?.rub)} / чел
                </span>
              </p>
              <p className={styled.clarification}>от 1 человека</p>
            </div>
            <button
              type="button"
              className={styled.btn_add_to_cart}
              onClick={handleAddToCart}
              disabled={!cabin}
            >
              Добавить в корзину
            </button>
          </div>
        </article>
      </li>
    </MobileDropdown>

  )
  return (
    <li
      className={styled.cabin}
      style={{
        position: "fixed",
        zIndex: "1000000000",
        left: position.left,
        top: position.top,
        pointerEvents: "none",
      }}
    >
      <article className={styled.card} style={{ pointerEvents: "auto" }}>
        <div className={styled.card__body}>
          <div className={styled.card__info}>
            <h3 className={styled.card__title}>{cabinType?.type_name}</h3>
            <p className={styled.card__description}>
              {cabinNumber ? `Каюта ${cabinNumber}` : ""}
            </p>
          </div>
          <Slider className={styled.card__slider} cabinImages={cabinPhotos} />
          {cabinType?.type_description && (
            <div
              className={styled.card__description_block}
              dangerouslySetInnerHTML={{ __html: cabinType.type_description }}
            />
          )}
        </div>
        <div className={styled.card__footer}>
          <div className={styled.footer__price}>
            <p className={styled.price}>
              от{" "}
              <span className={styled.price__value}>
                {formatPrice(cabinType?.prices?.main_bottom_currencies?.rub)} / чел
              </span>
            </p>
            <p className={styled.clarification}>от 1 человека</p>
          </div>
          <button
            type="button"
            className={styled.btn_add_to_cart}
            onClick={handleAddToCart}
            disabled={!cabin}
          >
            Добавить в корзину
          </button>
        </div>
      </article>
    </li>
  );
};

export default CabinSchemeModal;
