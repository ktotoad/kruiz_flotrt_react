"use client";

import React from "react";
import { formatDate, formatTime } from "@/shared/utils/cruiseDetailUtils";
import styled from "./BackAndForth.module.css"

const BackAndForth = ({props}) => {
  console.log('back and forth: ', props)
  return (
    <article className={styled.back_and_forth}>
      <div className={styled.date}>
        
        <p className={styled.date__value}>{formatDate(props?.dateStart) || "—"}</p>
        <p className={styled.date__time}>{formatTime(props?.dateStart) || "—"}</p>
      </div>
      <div className={styled.date__info}>
        <p className={styled.nights}>{props?.days} дней в пути</p>
        <div className={styled.strip}></div>
        <div className={styled.food}>
          <p className={styled.food__text}>{props?.cabinCapacity?.free} кают свободно</p>
        </div>
      </div>
      <div className={styled.date}>
        
        <p className={styled.date__value}>{formatDate(props?.dateEnd) || "—"}</p>
        <p className={styled.date__time}>{formatTime(props?.dateEnd) || "—"}</p>
      </div>
    </article>
  );
};

export default BackAndForth;
