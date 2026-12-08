"use client";

import React from "react";
import { formatPrice } from "@/entities/cabin-card/model/utils";
import styled from "./Tariff.module.css";

const Tariff = ({
  className = "",
  label = "старше 15 лет",
  price = 0,
  adult = true,
  count = 1,
  /** Вместо «Взрослый/Детский тариф» (напр. «Итого» для моря). */
  heading = null,
  /** Вместо «{count} чел.» справа (напр. «2 взрослых, 1 ребёнок» для моря). */
  quantityText = null,
  readOnly = false,
  onIncrement,
  onDecrement,
}) => {
  const countOrCustom =
    quantityText != null && String(quantityText).trim() !== ""
      ? String(quantityText).trim()
      : `${count} чел.`;

  const titlePrefix =
    heading != null && String(heading).trim() !== ""
      ? String(heading).trim()
      : `${adult ? "Взрослый" : "Детский"} тариф`;

  const controls = readOnly ? (
    <div
      className={`${styled.tariff__controls} ${styled.tariff__controls_static}`}
    >
      <span className={styled.tariff__count}>{countOrCustom}</span>
    </div>
  ) : (
    <div className={styled.tariff__controls}>
      <button
        type="button"
        className={`${styled.tariff__btn} ${styled.decrement}`}
        onClick={onDecrement}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.5 8H13.5"
            stroke="#212A33"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <span className={styled.tariff__count}>{countOrCustom}</span>
      <button
        type="button"
        className={`${styled.tariff__btn} ${styled.increment}`}
        onClick={onIncrement}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.5 8H13.5"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 2.5V13.5"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );

  return (
    <li className={`${styled.tariff} ${className}`}>
      <div className={styled.tariff__info}>
        <p className={styled.tariff__label}>{label}</p>
        <h4 className={styled.tariff__title}>
          {titlePrefix} · {formatPrice(price)}
        </h4>
      </div>
      {controls}
    </li>
  );
};

export default Tariff;
