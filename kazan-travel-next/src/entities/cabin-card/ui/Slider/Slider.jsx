"use client";

import React, { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const Slider = (props) => {
    const {
        className = '',
        cabinImages = [
        "https://i.broni.travel/img/5610/374429.jpeg",
        "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
        "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
      ],
    } = props;
      const [activeSlide, setActiveSlide] = useState(0);
      const swiperRef = useRef(null);
      const [showAllFeatures, setShowAllFeatures] = useState(false);
  return (
    <div className={`room-card-gallery relative bg-[#F3F7FA] rounded-xl h-[160px] ${className}`}>
      <div
        className="w-full h-full"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const total = cabinImages.length;
          const ratio = (e.clientX - rect.left) / rect.width;
          const idx = Math.min(Math.floor(ratio * total), total - 1);
          setActiveSlide(idx);
          const swiper = swiperRef.current;
          if (swiper && swiper.activeIndex !== idx) {
            swiper.slideTo(idx, 150);
          }
        }}
        onMouseLeave={() => {
          setActiveSlide(0);
          const swiper = swiperRef.current;
          if (swiper && swiper.activeIndex !== 0) {
            swiper.slideTo(0, 200);
          }
        }}
      >
        <Swiper
          modules={[Pagination]}
          spaceBetween={0}
          slidesPerView={1}
          allowTouchMove={true}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
          className="h-full"
        >
          {cabinImages.map((src, i) => (
            <SwiperSlide key={i} className="h-full">
              <img
                src={src}
                alt={`Номер ${i + 1}`}
                className="w-full h-full object-cover rounded-xl"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Точки пагинации */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
        {cabinImages.map((_, i) => (
          <span
            key={i}
            className={`block w-[6px] h-[6px] rounded-full ${
              i === activeSlide ? "bg-white" : "bg-[#ADB7C0]"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Slider;
