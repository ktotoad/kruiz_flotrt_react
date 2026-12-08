"use client";

import { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const DEFAULT_IMAGES = [
  "https://i.broni.travel/img/5610/374429.jpeg",
  "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
  "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
];

const GallerySlider = (props) => {
    const {
        className = "",
        images,
    } = props;
  const roomImages = (Array.isArray(images) && images.length > 0) ? images : DEFAULT_IMAGES;
  const [activeSlide, setActiveSlide] = useState(0);
  const swiperRef = useRef(null);
  return (
    <div className={`${className} relative bg-[#F3F7FA] rounded-[32px] h-[160px]`}>
      <div
        className="max-w-full w-full h-full"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const total = roomImages.length;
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
          allowTouchMove={false}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
          className="h-full w-full rounded-[32px]"
        >
          {roomImages.map((src, i) => (
            <SwiperSlide key={i} className="h-full rounded-[32px]">
              <img
                src={src}
                alt={`Номер ${i + 1}`}
                className="w-full h-full object-cover rounded-[32px]"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Точки пагинации */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
        {roomImages.map((_, i) => (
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

export default GallerySlider;
