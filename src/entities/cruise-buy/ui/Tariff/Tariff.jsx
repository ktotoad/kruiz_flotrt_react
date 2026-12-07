import React from "react";
import { formatPrice } from "@/entities/cabin-card/model/utils";
import styled from "./Tariff.module.css";

const Tariff = ({
  className = "",
  label = "старше 15 лет",
  price = 0,
  adult = true,
  count = 1,
  onIncrement,
  onDecrement,
}) => {
  return (
    <li className={`${styled.tariff} ${className}`}>
      <div className={styled.tariff__info}>
        <p className={styled.tariff__label}>{label}</p>
        <h4 className={styled.tariff__title}>
          {adult ? "Взрос." : "Детск."} тариф · {formatPrice(price)}
        </h4>
      </div>
      <div className={styled.tariff__controls}>
        <button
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
        <span className={styled.tariff__count}>{count} чел.</span>
        <button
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
    </li>
  );
};

export default Tariff;
