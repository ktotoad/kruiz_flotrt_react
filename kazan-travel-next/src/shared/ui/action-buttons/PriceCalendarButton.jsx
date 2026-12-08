"use client";


import React from 'react';

const PriceCalendarButton = ({ onClick }) => (
  <button
    type="button"
    className="flex items-center gap-[8px] text-[#ADB7C0] font-medium text-[14px] hover:text-[#212A33] transition-colors duration-200"
    onClick={onClick}
    aria-label="Календарь цен"
  >
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M15.8332 3.33325H4.1665C3.24603 3.33325 2.50016 4.07912 2.50016 4.99959V15.8329C2.50016 16.7534 3.24603 17.4993 4.1665 17.4993H15.8332C16.7536 17.4993 17.4995 16.7534 17.4995 15.8329V4.99959C17.4995 4.07912 16.7536 3.33325 15.8332 3.33325Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none" 
        stroke="currentColor" 
      />
      <path
        d="M13.3335 1.66675V5.00008"
        stroke="currentColor" 
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.6665 1.66675V5.00008"
        stroke="currentColor" 
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.50016 7.5H17.5002"
        stroke="currentColor" 
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    Календарь цен
  </button>
);

export default PriceCalendarButton;