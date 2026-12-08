import React from "react";
import { NavLink } from "react-router-dom";

/**
 * Табы «Круизы» / «Туры» над фильтром на страницах /cruises и /tours.
 * Переключение по клику — переход на другую страницу, активный таб подсвечивается.
 * Дизайн совпадает с табами на главной (form-block-main__tabs-navigation).
 */
const tabs = [
  { to: "/cruises", label: "Круизы", iconB: "ship_b.svg", iconW: "ship_w.svg" },
  { to: "/tours", label: "Туры", iconB: "tour_b.svg", iconW: "tour_b.svg" },
];

const iconBase = "/assets/img/icons/tabs";

export const CruisesToursTabs = () => {
  return (
    <div
      data-tabs-titles
      className="form-block-main__tabs form-block-main__tabs-navigation cruises-tours-tabs"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `form-block-main__tabs-title ${isActive ? "_tab-active" : ""}`
          }
        >
          <div className="form-block-main__icon">
            <img
              className="icon_b"
              src={`${iconBase}/${tab.iconB}`}
              alt=""
            />
            <img
              className="icon_w"
              src={`${iconBase}/${tab.iconW}`}
              alt=""
            />
          </div>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </div>
  );
};
