"use client";

import React from "react";
import { NavLink, useLocation } from '@/shared/lib/router';

/**
 * Табы «Круизы» / «Туры» над фильтром на страницах /cruises и /tours.
 * Переключение по клику — переход на другую страницу, активный таб подсвечивается.
 * Дизайн совпадает с табами на главной (form-block-main__tabs-navigation).
 */
const tabs = [
  // { to: "/cruises", label: "Круизы", iconB: "ship_b.svg", iconW: "ship_w.svg" },
  // { to: "/tours", label: "Туры", iconB: "tour_b.svg", iconW: "tour_b.svg" },
];

const iconBase = "/assets/img/icons/tabs";

export const CruisesToursTabs = () => {
  const { pathname } = useLocation();

  // Таб «Круизы» скрыт: в каталоге остались только круизы.
  if (!tabs.length) return null;

  return (
    <div
      data-tabs-titles
      className="form-block-main__tabs form-block-main__tabs-navigation cruises-tours-tabs"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) => {
            const active = isActive || (tab.to === "/cruises" && pathname === "/");
            return `form-block-main__tabs-title ${active ? "_tab-active" : ""}`;
          }}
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
