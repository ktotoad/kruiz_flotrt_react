"use client";

import React from "react";

export const SliderPrevArrow = React.forwardRef((props, ref) => {
  const { className = '', ...restProps } = props;
  return (
    <div
      ref={ref}
      className={`slider-examples__prev slider-controls__prev swiper-button-prev swiperButtonPrev ${className}`.trim()}
      {...restProps}
    >
      <svg
        width="12"
        height="24"
        viewBox="0 0 12 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M10.8048 23.19L1.56813 13.9533C0.477292 12.8625 0.477292 11.0775 1.56813 9.98667L10.8048 0.75"
          stroke="url(#paint0_linear_prev)"
          strokeWidth="1.5"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient
            id="paint0_linear_prev"
            x1="8.5123"
            y1="31.605"
            x2="-4.0516"
            y2="28.018"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#222D75" />
            <stop offset="1" stopColor="#222D75" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
});
