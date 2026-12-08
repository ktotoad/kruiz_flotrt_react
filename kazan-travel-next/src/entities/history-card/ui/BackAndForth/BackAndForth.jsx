"use client";

import styled from "./BackAndForth.module.css";

function formatShort(dateVal) {
  if (!dateVal) return "";
  const d = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

const BackAndForth = (props) => {
  const { className = "", dateDeparture, dateReturn, nights = "7 ночей", meal = "Без питания" } = props;
  const dateFrom = formatShort(dateDeparture) || "10 дек";
  const dateTo = formatShort(dateReturn) || "17 дек";
  return (
    <article className={`${styled.back_and_forth} ${className}`}>
      <div className={styled.date}>
        <h5 className={styled.date__title}>Заезд</h5>
        <p className={styled.date__value}>{dateFrom}</p>
      </div>
      <div className={styled.date__info}>
        <p className={styled.nights}>{nights}</p>
        <div className={styled.strip}></div>
        
      </div>
      <div className={styled.date}>
        <h5 className={styled.date__title}>Выезд</h5>
        <p className={styled.date__value}>{dateTo}</p>
      </div>
    </article>
  );
};

export default BackAndForth;
