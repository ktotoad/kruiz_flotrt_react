"use client";

import React from "react";
import { useMediaQuery } from "react-responsive";
import styled from "./BackAndForth.module.css";
import { formatTripShort } from "../../model/utils";

/**
 * Блок маршрута и дат круиза.
 * @param {string} route - Маршрут круиза (ключ route из API)
 * @param {number} days - Дней в пути
 * @param {number} nights - Ночей
 * @param {number} freeCabins - Свободных кают
 * @param {string} dateStart - Дата начала (datetime из API)
 * @param {string} dateEnd - Дата окончания (datetime из API)
 */
const BackAndForth = ({
  route,
  days,
  nights,
  freeCabins,
  dateStart,
  dateEnd,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 576 });
  const trip = isMobile ? formatTripShort(route) : route;
  const daysText = days != null ? `${days} дней` : nights != null ? `${nights} ночей` : "";
  const cabinsText = freeCabins != null ? `${freeCabins} кают свободно` : "";
  const dateInfo = [daysText, cabinsText].filter(Boolean).join(" в пути - ");

  const formatDate = (dateStr) => {
    if (!dateStr) return { value: "—", time: "" };
    try {
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return { value: "—", time: "" };
      const months = "янв фев мар апр май июн июл авг сен окт ноя дек".split(" ");
      const weekdays = "вс пн вт ср чт пт сб".split(" ");
      return {
        value: `${d.getDate()} ${months[d.getMonth()]}, ${weekdays[d.getDay()]}`,
        time: d.toTimeString().slice(0, 5),
      };
    } catch (_) {
      return { value: String(dateStr).slice(0, 16), time: "" };
    }
  };

  const start = formatDate(dateStart);
  const end = formatDate(dateEnd);

  return (
    <div className={styled.back_and_forth}>
      <div className={styled.date}>
        <h5 className={styled.date__value}>{start.value}</h5>
        <p className={styled.date__time}>{start.time || "—"}</p>
      </div>
      <div className={styled.date__info}>
        <p className={styled.date__info_text}>
          {dateInfo ? (
            <>
              {daysText && `${daysText} в пути`}
              {cabinsText && <span className={styled.date__info_cabin}> - {cabinsText}</span>}
            </>
          ) : (
            "—"
          )}
        </p>
        <div className={styled.strip}></div>
        <div className={styled.trip}>
          <p className={styled.trip__text}>{trip}</p>
        </div>
      </div>
      <div className={styled.date}>
        <h5 className={styled.date__value}>{end.value}</h5>
        <p className={styled.date__time}>{end.time || "—"}</p>
      </div>
    </div>
  );
};

export default BackAndForth;

