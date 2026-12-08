"use client";

import React from 'react';

const AviaFilterButton = ({ id, label, price, isActive, onToggle }) => {
    const handleClick = () => {
        onToggle(id);
    };

    return (
<button
  type="button"
  onClick={handleClick}
  aria-pressed={isActive}
  className={`
    avia-filter-btn
    flex items-center justify-between gap-[5px] rounded-[16px] px-5 py-2.5 
    font-medium text-base leading-[120%] transition-all duration-200 min-w-[140px]
    border box-border
    ${
      isActive
        ? 'bg-white border-[#222D75] text-[#212A33] shadow-sm'
        : 'bg-[#f3f7fa] border-transparent hover:bg-[#E8EDF2] text-[#212a33]'
    }
  `}
>
  <span>{label} от</span>
    <span className={`font-bold`}>
      {price}
    </span>

</button>
    );
};

export default AviaFilterButton;