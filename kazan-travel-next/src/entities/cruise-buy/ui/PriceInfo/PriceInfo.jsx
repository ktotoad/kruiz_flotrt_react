"use client";

import React from "react";
import { formatPrice } from "@/entities/cabin-card/model/utils";
import styled from "./PriceInfo.module.css";

/**
 * @param {object} price — cabinPrice со страницы бронирования (флаги isSeaPartyTotal / isRiverSearchTotal).
 * @param {number} [adultCount]
 * @param {number|null|undefined} orderDetailPrice — CruiseOrderDetail.price из API (итог заявки в админке); если задан, показываем его и не пересчитываем из price (после GET заявки флаги в cabinPrice теряются).
 */
const PriceInfo = ({ price, adultCount, orderDetailPrice }) => {
  if (!price) return null;

  const fromOrder = orderDetailPrice != null ? Number(orderDetailPrice) : NaN;
  if (Number.isFinite(fromOrder) && fromOrder > 0) {
    return (
      <div className={styled.buy__info}>
        <div className={styled.room__price}>
          <div className={styled.room__price_text}>Итого</div>
          <p className={styled.room__price_value}>{formatPrice(Math.round(fromOrder))}</p>
        </div>
      </div>
    );
  }

  const unitOrTotal = price.prices?.main_bottom?.adult ?? 0;
  const adults = Math.max(1, Math.floor(Number(adultCount)) || 1);
  /**
   * Только экран «живого» бронирования (ещё нет заявки): море — итог на состав; река по search — riverCabinSearchTotal; иначе каталог × взрослых.
   */
  const total = price.isRiverSearchTotal
    ? (price.riverCabinSearchTotal ?? unitOrTotal * adults)
    : price.isSeaPartyTotal
      ? unitOrTotal
      : unitOrTotal * adults;

  return (
    <div className={styled.buy__info}>
      {/* <ul className={styled.price__list}>
        <li className={styled.price}>
          <p className={styled.price__name}>Взрослый билет ({adultCount})</p>
          <p className={styled.price__value}>{formatPrice(adultTotal)}</p>
        </li>
      </ul> */}
      {/* Блок итоговой стоимости */}
      <div className={styled.room__price}>
        <div className={styled.room__price_text}>Итого</div>
        <p className={styled.room__price_value}>{formatPrice(total)}</p>
      </div>
    </div>
  );
};

export default PriceInfo;
