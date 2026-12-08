"use client";

import React from 'react';

export const SliderNextArrow = React.forwardRef((props, ref) => {
  const { className = '', ...restProps } = props;
  return (
    <div
      ref={ref} // Теперь ref передаётся на DOM-элемент
      className={`slider-examples__next slider-controls__next swiper-button-next swiperButtonNext ${className}`.trim()}
      {...restProps}
    >
      <svg width="12" height="24" viewBox="0 0 12 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0.75 23.19L9.98667 13.9533C11.0775 12.8625 11.0775 11.0775 9.98667 9.98667L0.75 0.75"
                      stroke="url(#paint0_linear_199_7745)" strokeWidth="1.5" stroke-miterlimit="10"
                      strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                    <linearGradient id="paint0_linear_199_7745" x1="8.5123" y1="31.605" x2="-4.0516"
                                    y2="28.018" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#222D75"/>
                        <stop offset="1" stopColor="#222D75"/>
                    </linearGradient>
                </defs>
            </svg>
    </div>
  );
});
