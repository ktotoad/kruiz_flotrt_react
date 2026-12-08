"use client";

import React, { useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

const RatingIcon = () => (
  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
    <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
  </svg>
);

const MapModal = ({ 
  hotel, 
  isOpen, 
  onClose, 
  isFavorite = false, 
  onToggleFavorite 
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const swiperRef = useRef(null);

  if (!isOpen || !hotel) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      {/* Закрытие по клику на фон */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Сама карточка */}
      <div 
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-[420px] mx-4 overflow-hidden animate-modalPop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Кнопка закрытия */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center text-[#8A94A6] hover:text-[#212A33] transition-colors"
        >
          ✕
        </button>

        {/* Избранное */}
        <button
          onClick={() => onToggleFavorite?.(hotel.id)}
          className="absolute top-4 left-4 z-10 w-9 h-9 bg-white rounded-2xl shadow flex items-center justify-center"
        >
          <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
            <path 
              d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605Z" 
              fill={isFavorite ? "#FF4D4D" : "transparent"}
              stroke={isFavorite ? "#FF4D4D" : "#212A33"}
              strokeWidth="1.5"
            />
          </svg>
        </button>

        <div className="flex">
          {/* Галерея слева */}
          <div className="relative w-[128px] flex-shrink-0 overflow-hidden rounded-l-3xl">
            <div
              className="w-full h-full cursor-pointer"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const total = hotel.images?.length || 1;
                const ratio = (e.clientX - rect.left) / rect.width;
                const idx = Math.min(Math.floor(ratio * total), total - 1);
                setActiveSlide(idx);
                swiperRef.current?.slideTo(idx, 0);
              }}
              onMouseLeave={() => {
                setActiveSlide(0);
                swiperRef.current?.slideTo(0, 200);
              }}
            >
              <Swiper
                modules={[Pagination]}
                slidesPerView={1}
                allowTouchMove={false}
                onSwiper={(swiper) => (swiperRef.current = swiper)}
                className="h-full"
              >
                {(hotel.images || ['https://via.placeholder.com/128x128']).map((src, i) => (
                  <SwiperSlide key={i}>
                    <img src={src.trim()} alt={hotel.name} className="w-full h-full object-cover" />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Индикатор слайдов */}
            {(hotel.images?.length || 1) > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {hotel.images.map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeSlide ? 'bg-white scale-125' : 'bg-white/60'}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Контент */}
          <div className="flex-1 p-5 flex flex-col">
            <div>
              <div className="flex items-start gap-2">
                <h3 className="text-[#212A33] text-[17px] font-bold leading-tight flex-1">
                  {hotel.name}
                </h3>
              </div>

              <p className="text-[#8A94A6] text-sm mt-1 line-clamp-2">{hotel.address}</p>

              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 bg-gradient-to-br from-[#71D766] to-[#53B948] text-white text-xs font-black px-2 py-1 rounded-xl">
                  <RatingIcon />
                  {hotel.rating}
                </div>
                <span className="text-[#8A94A6] text-xs">{hotel.reviews} отзывов</span>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-[#8A94A6] text-xs">{hotel.nights}</div>
                  <div className="text-2xl font-black text-[#212A33]">{hotel.price}</div>
                </div>

                <button className="bg-gradient-to-r from-[#222D75] to-[#222D75] text-white font-bold text-sm px-8 py-3 rounded-2xl hover:brightness-110 transition">
                  Выбрать
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapModal;