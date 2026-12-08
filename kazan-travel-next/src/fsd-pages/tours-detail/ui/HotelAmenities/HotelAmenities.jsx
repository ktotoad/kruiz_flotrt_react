"use client";

import React, { useState } from "react";

/** Один общий значок для пункта удобства (галочка в круге). */
const AmenityIcon = () => (
  <span className="amenity-icon flex-shrink-0">
    <svg
      viewBox="0 0 22 22"
      width="22"
      height="22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="hotel-amenity-grad"
          x1="16.86"
          x2="2.65"
          y1="26"
          y2="19.15"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="rgb(49,142,236)" stopOpacity="1" />
          <stop offset="1" stopColor="rgb(0,213,255)" stopOpacity="1" />
        </linearGradient>
      </defs>
      <path
        d="M6.86 16.82L9.7 19.02c.37.37 1.19.55 1.74.55h3.48c1.1 0 2.29-.83 2.57-1.93l2.2-6.69c.46-1.28-.38-2.38-1.75-2.38h-3.67c-.55 0-1-.46-.91-1.11l.46-2.93c.18-.83-.37-1.74-1.2-2.02-.73-.28-1.65.09-2.02.64L6.86 8.75"
        fillRule="nonzero"
        stroke="url(#hotel-amenity-grad)"
        strokeWidth="1.5"
      />
      <path
        d="M2.18 7.84c0-1.28.55-1.74 1.83-1.74h.92c1.28 0 1.83.46 1.83 1.74v8.98c0 1.28-.55 1.74-1.83 1.74h-.92c-1.28 0-1.83-.46-1.83-1.74V7.84z"
        fillRule="nonzero"
        stroke="url(#hotel-amenity-grad)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  </span>
);

const HotelAmenities = ({ hotelDetails }) => {
  const rawTags = Array.isArray(hotelDetails?.services?.tags)
    ? hotelDetails.services.tags
    : [];
  const tags = rawTags.filter((tag) => tag?.name !== "Доп.фильтры");

  const [showAll, setShowAll] = useState(false);

  const visibleTags = showAll ? tags : tags.slice(0, 2);
  const hasMore = tags.length > 2;

  return (
    <div className="hotel-amenities-card flex flex-col border border-[#E8EDF2] rounded-[40px] px-7.5 pt-7.5 pb-8.75">
      <h2 className="hotel-amenities-title text-xl font-semibold mb-5">
        Удобства отеля
      </h2>

      {tags.length === 0 ? (
        <p className="text-[14px] text-[#212A33]/70 mb-6">
          Нет данных об удобствах
        </p>
      ) : (
        <div className="flex flex-col gap-6 mb-6">
          {/* Видимые категории (всегда показываем) */}
          {visibleTags.map((tag) => (
            <div key={tag.id ?? tag.name} className="flex flex-col gap-3">
              <h3 className="text-[14px] font-bold text-[#212A33]">
                {tag.name}
              </h3>
              <ul className="hotel-amenities-list grid grid-cols-1 gap-4 text-[14px] font-medium">
                {Array.isArray(tag.items) &&
                  tag.items.map((item) => (
                    <li
                      key={item.id ?? item.name}
                      className="hotel-amenity-item flex items-center gap-2"
                    >
                      {/* <AmenityIcon /> */}
                      <span style={{fontWeight: 900}}>· </span>
                      <span>{item.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Кнопка показывается только если удобств больше 2 */}
      {hasMore && (
        <button
          className="hotel-amenities-link w-max flex items-center h-10 px-4 py-3 rounded-[16px] bg-[#F3F7FA] text-[#212A33] text-[14px] font-medium hover:bg-[#E8EDF2] transition-colors duration-200"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Скрыть" : "Все удобства"}
        </button>
      )}
    </div>
  );
};

export default HotelAmenities;
