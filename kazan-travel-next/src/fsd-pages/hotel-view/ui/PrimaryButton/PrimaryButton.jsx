"use client";

// src/ui/PrimaryButton/PrimaryButton.jsx
import React from 'react';

const PrimaryButton = ({ children, onClick, className = '', ...props }) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex justify-center items-center
        rounded-[22px]
        bg-[linear-gradient(-10.83deg,#222D75,#222D75)]
        text-white text-[18px] font-medium leading-[120%]
        opacity-100
        hover:opacity-90
        active:opacity-85
        transition-opacity duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-white/30
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default PrimaryButton;