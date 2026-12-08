"use client";


import React from 'react';

const AllFiltersToggle = ({ onClick }) => {
  return (
    <button
      type="button"
      className="all-filters-toggle-btn flex items-center justify-between gap-[18px] rounded-xl bg-[#f3f7fa] px-5 py-2.5 text-[#212a33] font-medium text-base leading-[120%] hover:bg-[#E8EDF2] transition-all duration-200 focus:outline-none min-w-[140px]"
      onClick={onClick}
      aria-label="Открыть все фильтры"
    >
      <span>Все фильтры</span>
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18.333 5.41675L13.333 5.41675"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.00033 5.41675L1.66699 5.41675"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.33366 8.33333C6.72283 8.33333 5.41699 7.0275 5.41699 5.41667C5.41699 3.80584 6.72283 2.5 8.33366 2.5C9.94449 2.5 11.2503 3.80584 11.2503 5.41667C11.2503 7.0275 9.94449 8.33333 8.33366 8.33333Z"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.3333 14.5833L15 14.5833"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        < path
          d="M6.66699 14.5833L1.66699 14.5833"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6667 17.5001C10.0558 17.5001 8.75 16.1942 8.75 14.5834C8.75 12.9726 10.0558 11.6667 11.6667 11.6667C13.2775 11.6667 14.5833 12.9726 14.5833 14.5834C14.5833 16.1942 13.2775 17.5001 11.6667 17.5001Z"
          stroke="#212A33"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
};

export default AllFiltersToggle;