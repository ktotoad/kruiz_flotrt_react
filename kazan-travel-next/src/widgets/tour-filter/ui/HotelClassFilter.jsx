"use client";

import React from 'react';
import { useToursFilterStore } from '../model/store';


const STAR_COUNT = 5;

const HotelClassFilter = () => {
  const { filters, setFilter } = useToursFilterStore();
  const selected = filters.hotelClass || 0;

  const handleClick = (index) => {
    const newValue = selected === index + 1 ? 0 : index + 1;
    setFilter('hotelClass', newValue);
  };

  return (
    <div className="filter__item filter__item--stars">
      <span className="filter__item-label">Класс отеля</span>
      <div className="filter__stars">
        {Array.from({ length: STAR_COUNT }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`filter__star-btn ${selected > i ? 'active' : ''}`}
            onClick={() => handleClick(i)}
            aria-label={`Выбрать ${i + 1} звёзд`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11.4421 1.92495L12.9087 4.85828C13.1087 5.26662 13.6421 5.65828 14.0921 5.73328L16.7504 6.17495C18.4504 6.45828 18.8504 7.69162 17.6254 8.90828L15.5587 10.975C15.2087 11.325 15.0171 12 15.1254 12.4833L15.7171 15.0416C16.1837 17.0666 15.1087 17.85 13.3171 16.7916L10.8254 15.3166C10.3754 15.05 9.63375 15.05 9.17541 15.3166L6.68375 16.7916C4.90041 17.85 3.81708 17.0583 4.28375 15.0416L4.87541 12.4833C4.98375 12 4.79208 11.325 4.44208 10.975L2.37541 8.90828C1.15875 7.69162 1.55041 6.45828 3.25041 6.17495L5.90875 5.73328C6.35041 5.65828 6.88375 5.26662 7.08375 4.85828L8.55041 1.92495C9.35041 0.333285 10.6504 0.333285 11.4421 1.92495Z"
                fill="currentColor"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};

export default HotelClassFilter;