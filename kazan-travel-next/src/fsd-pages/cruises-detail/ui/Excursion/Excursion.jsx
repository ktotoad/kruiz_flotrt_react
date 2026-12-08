"use client";

import { useState } from "react";
import ExcursionRoute from "../ExcursionRoute/ExcursionRoute";
import styled from "./Excursion.module.css";

const Excursion = ({ cruise }) => {
  const [isShown, setIsShown] = useState(false);
  console.log("excursion timetable:", cruise.timetable);
  const routes = isShown ? cruise?.timetable : cruise?.timetable.slice(0, 3);
  return (
    <article className={styled.excursion}>
      <div className={styled.excursion__header}>
        <h2 className={styled.excursion__title}>
          Маршрут и экскурсии · {cruise?.pointsInRoute?.length} точек
        </h2>
        <p className={styled.excursion__text}>
          Полный маршрут · {cruise?.route}
        </p>
      </div>
      <ul className={styled.excursion__list}>
        {routes.map((route, index) => (
          <ExcursionRoute
            key={index}
            index={index}
            route={route}
            lastIndex={routes.length - 1}
          ></ExcursionRoute>
        ))}
      </ul>

      {routes.length > 2 && (
        <button className={styled.button__all} onClick={() => { setIsShown(prevState => !prevState) }}>{isShown ? 'Скрыть' : 'Просмотреть'} весь маршрут</button>
      )}
    </article>
  );
};

export default Excursion;
