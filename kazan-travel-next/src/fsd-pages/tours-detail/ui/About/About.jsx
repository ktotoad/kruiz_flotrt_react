"use client";

import React, { useState } from "react";
import styled from "./About.module.css";

// Иконка галочки 
function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={styled.dignity__benefit}
    >
      <path
        d="M5.99992 14.6668H9.99992C13.3333 14.6668 14.6666 13.3335 14.6666 10.0002V6.00016C14.6666 2.66683 13.3333 1.3335 9.99992 1.3335H5.99992C2.66659 1.3335 1.33325 2.66683 1.33325 6.00016V10.0002C1.33325 13.3335 2.66659 14.6668 5.99992 14.6668Z"
        fill="url(#paint0_linear_about)"
        stroke="url(#paint1_linear_about)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.16675 7.99995L7.05341 9.88662L10.8334 6.11328"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="paint0_linear_about" x1="1.33325" y1="1.57159" x2="14.3287" y2="5.77601" gradientUnits="userSpaceOnUse">
          <stop stopColor="#71D766" />
          <stop offset="1" stopColor="#53B948" />
        </linearGradient>
        <linearGradient id="paint1_linear_about" x1="1.33325" y1="1.57159" x2="14.3287" y2="5.77601" gradientUnits="userSpaceOnUse">
          <stop stopColor="#71D766" />
          <stop offset="1" stopColor="#53B948" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// Функции парсинга 
function parseUlLi(htmlString) {
  if (!htmlString || typeof htmlString !== "string") return [];
  const matches = htmlString.match(/<LI>([\s\S]*?)<\/LI>/gi);
  if (!matches) return [];
  return matches.map((m) => m.replace(/<\/?LI>/gi, "").trim()).filter(Boolean);
}

function brToNewline(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/<BR\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .trim();
}

const About = ({ description = "", hotel = null, hotelDetails = null }) => {
  const common = hotelDetails?.common ?? hotelDetails?.сommon ?? hotel?.common ?? hotel?.сommon;
  const hotelDescription =
    common?.description ||
    description ||
    "Описание отеля будет добавлено позже.";

  const infra = hotelDetails?.infrastructure ?? {};
  const services = hotelDetails?.services ?? {};
  const meals = hotelDetails?.meals ?? {};

  // Все секции
  const allSections = [
    { title: "Пляж", items: parseUlLi(infra.beach) },
    { title: "Территория отеля", items: parseUlLi(infra.territory) },
    { title: "Услуги", items: parseUlLi(services.available) },
    { title: "Бесплатные услуги", items: parseUlLi(services.free) },
    { title: "Платные услуги", items: parseUlLi(services.servicesPay) },
    { title: "Анимация", items: parseUlLi(services.animation) },
    { title: "Для детей", items: parseUlLi(services.child) },
    { title: "В номере", items: parseUlLi(services.inRoom) },
  ].filter((s) => s.items.length > 0);

  const mealsList = parseUlLi(meals.list);
  const mealsDescription = brToNewline(meals.description);
  const hasMeals = mealsList.length > 0 || mealsDescription;

  // Первые 3 секции всегда видны
  const visibleSections = allSections.slice(0, 3);
  // Остальные — скрытые до раскрытия
  const hiddenSections = allSections.slice(3);

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={styled.about}>
      <div className={styled.description}>
        <h2 className={styled.description__title}>Об отеле</h2>
        <p className={styled.description__text}>{hotelDescription}</p>
      </div>

      {/* Всегда видимые секции (первые 3) */}
      {visibleSections.length > 0 && (
        <ul className={styled.features}>
          {visibleSections.map((section) => (
            <li key={section.title} className={styled.feature}>
              <h3 className={styled.feature__title}>{section.title}</h3>
              <ul className={styled.dignity__row}>
                {section.items.map((text, idx) => (
                  <li key={idx} className={styled.dignity}>
                    <CheckIcon />
                    <p className={styled.dignity__name}>{text}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {/* Скрываемый блок — остальное + Питание */}
      <div
        className={`${styled.hiddenContent} ${isExpanded ? styled.expanded : ""}`}
      >
        {/* Остальные секции */}
        {hiddenSections.length > 0 && (
          <ul className={styled.features}>
            {hiddenSections.map((section) => (
              <li key={section.title} className={styled.feature}>
                <h3 className={styled.feature__title}>{section.title}</h3>
                <ul className={styled.dignity__row}>
                  {section.items.map((text, idx) => (
                    <li key={idx} className={styled.dignity}>
                      <CheckIcon />
                      <p className={styled.dignity__name}>{text}</p>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}

        {/* Питание — всегда внизу скрытого блока */}
        {hasMeals && (
          <div className={styled.feature}>
            <h3 className={styled.feature__title}>Питание</h3>
            {mealsList.length > 0 && (
              <ul className={styled.dignity__row}>
                {mealsList.map((text, idx) => (
                  <li key={idx} className={styled.dignity}>
                    <CheckIcon />
                    <p className={styled.dignity__name}>{text}</p>
                  </li>
                ))}
              </ul>
            )}
            {mealsDescription && (
              <p
                className={styled.description__text}
                style={{ whiteSpace: "pre-line", marginTop: mealsList.length ? 12 : 0 }}
              >
                {mealsDescription}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Кнопка развернуть/свернуть */}
      {(hiddenSections.length > 0 || hasMeals) && (
        <button
          type="button"
          className={`${styled.about__more} ${isExpanded ? styled.expanded : ""}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Свернуть описание" : "Развернуть описание"}
        </button>
      )}
    </div>
  );
};

export default About;