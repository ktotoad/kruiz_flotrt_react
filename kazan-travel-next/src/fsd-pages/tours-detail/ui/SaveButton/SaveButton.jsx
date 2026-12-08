"use client";

import React from 'react';

const SaveButton = ({ onClick, saved = false }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 cursor-pointer group transition-all duration-200"
      aria-label={saved ? "Удалить из избранного" : "Сохранить в избранное"}
    >
      <svg
        viewBox="0 0 16 16"
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill={saved ? '#FF4D4D' : 'none'}
        stroke={saved ? '#FF4D4D' : '#ADB7C0'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1"
        className={`transition-colors duration-200 ${
          !saved ? 'group-hover:stroke-[#212A33]' : ''
        }`}
      >
        <path d="M13.4181 8.67813C14.6625 7.43373 14.8461 5.38651 13.6684 4.07874C13.3735 3.75022 13.0146 3.48524 12.6139 3.29998C12.2131 3.11471 11.7788 3.01304 11.3374 3.00117C10.8961 2.98931 10.4569 3.06749 10.0468 3.23095C9.63665 3.3944 9.26411 3.63971 8.95191 3.95191L8 4.90381L7.17813 4.08194C5.93374 2.83753 3.88651 2.65394 2.57874 3.83157C2.25022 4.12654 1.98524 4.48536 1.79998 4.88613C1.61471 5.28689 1.51304 5.7212 1.50117 6.16256C1.48931 6.60392 1.56749 7.04307 1.73094 7.45321C1.8944 7.86335 2.13971 8.23589 2.45191 8.5481L7.64645 13.7426C7.74022 13.8364 7.86739 13.8891 8 13.8891C8.13261 13.8891 8.25979 13.8364 8.35356 13.7426L13.4181 8.67813Z" />
      </svg>

      <span
        className={`text-[12px] font-medium leading-[120%] transition-colors duration-200 ${
          saved
            ? 'text-[#FF4D4D]'
            : 'text-[#ADB7C0] group-hover:text-[#212A33]'
        }`}
      >
        {saved ? 'В избранном' : 'Сохранить'}
      </span>
    </button>
  );
};

export default SaveButton;