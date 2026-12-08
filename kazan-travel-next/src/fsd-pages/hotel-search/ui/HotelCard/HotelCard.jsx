"use client";

import React, { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';


const RatingIcon = () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
        <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
    </svg>
);

const HotelCard = ({ hotel }) => {
    const [favorites, setFavorites] = useState(new Set());
    const [activeSlide, setActiveSlide] = useState(0);
    const swiperRef = useRef(null);

    const toggleFavorite = () => {
        setFavorites((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(hotel.id)) {
                newSet.delete(hotel.id);
            } else {
                newSet.add(hotel.id);
            }
            return newSet;
        });
    };

    const renderTag = () => {
        if (!hotel.tag) return null;

        const bgClass =
            hotel.tag === 'recommended'
                ? 'bg-gradient-to-br from-[#222D75] to-[#222D75]'
                : 'bg-gradient-to-br from-[#71D766] to-[#53B948]';

        const text = hotel.tag === 'recommended' ? 'Рекомендуем' : 'Все довольны!';

        return (
            <div className={`absolute z-10 top-5 left-5 h-[24px] rounded-[10px] ${bgClass} flex items-center justify-center px-4 py-3`} style={{ fontWeight: 900 }}>
                <span className="text-white text-[12px] font-bold text-center">{text}</span>
            </div>
        );
    };

    return (
        <div className="box-border border border-[rgba(232,237,242,1)] rounded-[28px] bg-white p-[10px_10px_15px] h-full flex flex-col relative">
            {/* Тег */}
            {renderTag()}


            {/* избранное" */}
            <div className="absolute z-10 top-[19] right-2 w-[45px] h-[45px] flex items-center justify-center">
                <button
                    onClick={toggleFavorite}
                    className={`w-[24px] h-[24px] rounded-[10px] bg-[#212A33] flex items-center justify-center transition-all duration-200 ease-in-out ${favorites.has(hotel.id) ? 'opacity-100' : 'opacity-50 hover:opacity-100'
                        }`}
                    aria-label={favorites.has(hotel.id) ? "Убрать из избранного" : "Добавить в избранное"}
                >

                    <svg
                    width="18" 
                    height="18" 
                    viewBox="0 0 18 18" 
                    fill="none"
                    className="transition-colors duration-200"
                     xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605V15.4605Z" 
                         fill={favorites.has(hotel.id) ? "#FF4D4D" : "#FFFFFF"}
                        stroke={favorites.has(hotel.id) ? "#FF4D4D" : "#FFFFFF"}
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>


            <div className="mb-[15px] overflow-hidden rounded-[18px] h-[170px] relative">
                <div
                    className="w-full h-full"
                    onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const total = hotel.images.length;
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
                        className="h-full"
                    >
                        {hotel.images.map((src, i) => (
                            <SwiperSlide key={i} className="h-full">
                                <img src={src.trim()} alt={`${hotel.name} ${i + 1}`} className="w-full h-full object-cover" />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>

                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
                    {hotel.images.map((_, i) => (
                        <span
                            key={i}
                            className={`block w-[6px] h-[6px] rounded-full ${i === activeSlide ? 'bg-white' : 'bg-[#ADB7C0]'}`}
                        />
                    ))}
                </div>
            </div>


            <div className="flex items-start justify-between mb-3">
                <div>
                    <h3 className="text-[#212A33] text-[18px] font-medium mb-[7px]">{hotel.name}</h3>
                    <p className="text-[#adb7c0] text-[12px] font-medium mt-1">{hotel.address}</p>
                </div>
                <div className="ml-[10px] text-[12px] font-medium flex justify-center items-center px-[6px] h-[18px] rounded-[28px] bg-[#212A33] text-white leading-none w-max">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
                        <path d="M9.15327 1.67326L10.3266 4.01993C10.4866 4.3466 10.9133 4.65993 11.2733 4.71993L13.3999 5.07326C14.7599 5.29993 15.0799 6.2866 14.0999 7.25993L12.4466 8.91326C12.1666 9.19326 12.0133 9.73326 12.0999 10.1199L12.5733 12.1666C12.9466 13.7866 12.0866 14.4133 10.6533 13.5666L8.65994 12.3866C8.29994 12.1733 7.70661 12.1733 7.33994 12.3866L5.34661 13.5666C3.91994 14.4133 3.05327 13.7799 3.42661 12.1666L3.89994 10.1199C3.98661 9.73326 3.83327 9.19326 3.55327 8.91326L1.89994 7.25993C0.926606 6.2866 1.23994 5.29993 2.59994 5.07326L4.72661 4.71993C5.07994 4.65993 5.50661 4.3466 5.66661 4.01993L6.83994 1.67326C7.47994 0.399928 8.51994 0.399928 9.15327 1.67326Z" />
                    </svg>
                    <span className="ml-[4px]">{hotel.badgeRating}</span>
                </div>
            </div>


            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 px-2 py-1.5 rounded-[10px] bg-gradient-to-br from-[#71D766] to-[#53B948]">
                        <RatingIcon />
                        <span className="text-[#F3F7FA] text-[12px] font-medium leading-[120%]">{hotel.rating}</span>
                    </div>
                    <p className="text-[#adb7c0] text-[11px] font-medium leading-[100%]">{hotel.reviews} оценок</p>
                </div>

                <div className="text-right">
                    <p className="text-[#212A33] text-[11px] font-medium mb-1">{hotel.nights}</p>
                    <p className="text-[#212A33] text-[24px] font-extrabold">{hotel.price}</p>
                </div>
            </div>
        </div>
    );
};

export default HotelCard;