"use client";

import React from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import Tariff from "../Tariff/Tariff";
import styled from "./Tourists.module.css";

function adultsWord(n) {
  const k = n % 10;
  const k100 = n % 100;
  if (k100 >= 11 && k100 <= 14) return `${n} взрослых`;
  if (k === 1) return `${n} взрослый`;
  if (k >= 2 && k <= 4) return `${n} взрослых`;
  return `${n} взрослых`;
}

function childrenWord(n) {
  const k = n % 10;
  const k100 = n % 100;
  if (k100 >= 11 && k100 <= 14) return `${n} детей`;
  if (k === 1) return `${n} ребёнок`;
  if (k >= 2 && k <= 4) return `${n} ребёнка`;
  return `${n} детей`;
}

const Tourists = ({ price, isSea }) => {
  const { adultCount, seaChildrenCount } = useCabinsStore();
  const adultPrice = price?.prices?.main_bottom?.adult ?? 0;

  const parts = [adultsWord(adultCount)];
  if (seaChildrenCount > 0) {
    parts.push(childrenWord(seaChildrenCount));
  }
  const seaQuantityText = parts.join(", ");

  return (
    <ul className={styled.tourists}>
      <Tariff
        className={styled.tourists__el}
        label="старше 15 лет"
        price={adultPrice}
        adult
        count={adultCount}
        heading={isSea ? "Итого" : null}
        quantityText={isSea ? seaQuantityText : null}
        readOnly
      />
    </ul>
  );
};

export default Tourists;
