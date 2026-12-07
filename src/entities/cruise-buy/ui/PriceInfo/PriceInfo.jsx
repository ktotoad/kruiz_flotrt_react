import React from "react";
import { formatPrice } from "@/entities/cabin-card/model/utils";
import styled from "./PriceInfo.module.css";

const PriceInfo = ({ price, adultCount }) => {
  const adultUnitPrice = price?.prices?.main_bottom?.adult ?? 0;
  const adultTotal = adultUnitPrice * adultCount;
  const total = adultTotal;

  if (!price) return null;

  return (
    <div className={styled.buy__info}>
      {/* <ul className={styled.price__list}>
        <li className={styled.price}>
          <p className={styled.price__name}>Взрослый билет ({adultCount})</p>
          <p className={styled.price__value}>{formatPrice(adultTotal)}</p>
        </li>
      </ul> */}
      <div className={styled.room__price}>
        <div className={styled.room__price_text}>Итого</div>
        <p className={styled.room__price_value}>{formatPrice(total)}</p>
      </div>
    </div>
  );
};

export default PriceInfo;
