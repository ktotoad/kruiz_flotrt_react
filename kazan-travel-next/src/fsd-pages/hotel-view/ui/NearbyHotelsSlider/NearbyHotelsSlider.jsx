"use client";

import React, { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, } from 'swiper/modules';


import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const RatingIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
    <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
  </svg>
);

const mockHotels = [
  {
    id: 1,
    name: "Valo Network",
    address: "ул. Салова, 61к5 · 6,7 км от центра",
    rating: 8,
    badgeRating: 3,
    reviews: 532,
    price: "12 600 ₽",
    nights: "за 4 ночи",
    images: [
      "https://i.broni.travel/img/5610/374429.jpeg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 2,
    name: "Grand Plaza Hotel",
    address: "пр. Ленина, 15 · 1.2 км от центра",
    rating: 9,
    badgeRating: 4,
    reviews: 1240,
    price: "18 900 ₽",
    nights: "за 3 ночи",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
    ],
    tag: "satisfied",
  },
  {
    id: 3,
    name: "City Comfort Inn",
    address: "ул. Гоголя, 22 · 3.1 км от центра",
    rating: 7,
    badgeRating: 3,
    reviews: 892,
    price: "9 400 ₽",
    nights: "за 2 ночи",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
    ],
    tag: undefined,
  },
  {
    id: 4,
    name: "Park View Resort",
    address: "наб. Реки, 8 · 5.0 км от центра",
    rating: 8.5,
    badgeRating: 5,
    reviews: 2105,
    price: "22 300 ₽",
    nights: "за 5 ночей",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
    ],
    tag: "recommended",
  },
  {
    id: 5,
    name: "Valo Network",
    address: "ул. Салова, 61к5 · 6,7 км от центра",
    rating: 8,
    badgeRating: 3,
    reviews: 532,
    price: "12 600 ₽",
    nights: "за 4 ночи",
    images: [
      "https://i.broni.travel/img/5610/374429.jpeg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 6,
    name: "Grand Plaza Hotel",
    address: "пр. Ленина, 15 · 1.2 км от центра",
    rating: 9,
    badgeRating: 4,
    reviews: 1240,
    price: "18 900 ₽",
    nights: "за 3 ночи",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
    ],
    tag: "satisfied",
  },
  {
    id: 7,
    name: "City Comfort Inn",
    address: "ул. Гоголя, 22 · 3.1 км от центра",
    rating: 7,
    badgeRating: 3,
    reviews: 892,
    price: "9 400 ₽",
    nights: "за 2 ночи",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
    ],
    tag: undefined,
  },
  {
    id: 8,
    name: "Park View Resort",
    address: "наб. Реки, 8 · 5.0 км от центра",
    rating: 8.5,
    badgeRating: 5,
    reviews: 2105,
    price: "22 300 ₽",
    nights: "за 5 ночей",
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://i.broni.travel/img/5610/374429.jpeg",
    ],
    tag: "recommended",
  },
];

const PrevArrow = () => (
  <svg viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" width="34" height="34" fill="none">
    <defs>
      <linearGradient id="paint_linear_prev" x1="18.9576111" x2="6.39370871" y1="36.6347847" y2="33.0478287" gradientUnits="userSpaceOnUse">
        <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1" />
        <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1" />
      </linearGradient>
    </defs>
    <path
      d="M21.2501 28.2198L12.0134 18.9831C10.9226 17.8923 10.9226 16.1073 12.0134 15.0165L21.2501 5.77979"
      fill="none"
      stroke="url(#paint_linear_prev)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </svg>
);

const NextArrow = () => (
  <svg viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" width="34" height="34" fill="none">
    <defs>
      <linearGradient id="paint_linear_next" x1="18.9576111" x2="6.39370871" y1="36.6347847" y2="33.0478287" gradientUnits="userSpaceOnUse">
        <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1" />
        <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1" />
      </linearGradient>
    </defs>
    <path
      d="M12.7499 28.2198L21.9866 18.9831C23.0774 17.8923 23.0774 16.1073 21.9866 15.0165L12.7499 5.77979"
      fill="none"
      stroke="url(#paint_linear_next)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </svg>
);

const NearbyHotelsSlider = () => {
  const [favorites, setFavorites] = useState(new Set());
  const [activeSlides, setActiveSlides] = useState({});
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperInstances = useRef({});

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const renderTag = (tagType) => {
    if (!tagType || typeof tagType !== 'string' || tagType.trim() === '') {
      return null;
    }

    let text = '';
    let bgClass = '';

    if (tagType === 'recommended') {
      text = 'Рекомендуем';
      bgClass = 'bg-gradient-to-br from-[#222D75] to-[#222D75]';
    } else if (tagType === 'satisfied') {
      text = 'Все довольны!';
      bgClass = 'bg-gradient-to-br from-[#71D766] to-[#53B948]';
    } else {
      return null;
    }

    return (
      <div
        className={`absolute font-bold z-10 top-5 left-5 h-[24px] rounded-[10px] ${bgClass} flex items-center justify-center px-4 py-3`}
      >
        <span className="text-white text-[12px] leading-[120%] tracking-[0%] text-center">
          {text}
        </span>
      </div>
    );
  };

  return (
    <div className="hotel-slider py-8">
      <h2 className="hotel-slider-title text-[38px] text-center font-base text-[#212A33] mb-11">Другие варианты отелей рядом</h2>

      <div className="hotel-slider relative">
        <button
          ref={prevRef}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-15 z-10 opacity-80 hover:opacity-100 transition-opacity duration-200 focus:outline-none hidden md:block"
          aria-label="Предыдущий"
        >
          <PrevArrow />
        </button>

        <button
          ref={nextRef}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-15 z-10 opacity-80 hover:opacity-100 transition-opacity duration-200 focus:outline-none hidden md:block"
          aria-label="Следующий"
        >
          <NextArrow />
        </button>

        <Swiper
          modules={[Navigation]}
          spaceBetween={20}
          slidesPerView={4}
          navigation={{
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onBeforeInit={(swiper) => {
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
          }}
          breakpoints={{
            0: { slidesPerView: 1.2, spaceBetween: 15 },
            480: { slidesPerView: 1.2, spaceBetween: 15 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="!pb-4"
        >
          {mockHotels.map((hotel) => {
            const activeIndex = activeSlides[hotel.id] || 0;

            return (
              <SwiperSlide className="hotel-card-slide" key={hotel.id}>
                <div className="box-border border border-[rgba(232,237,242,1)] rounded-[28px] bg-white p-[10px_10px_15px] h-full flex flex-col relative">
                  {/* Тег */}
                  {renderTag(hotel.tag)}

                  {/* избранное кнопочка*/}
                  <button
                    onClick={() => toggleFavorite(hotel.id)}
                    className={`absolute z-10 top-5 right-5 w-[24px] h-[24px] rounded-[10px] bg-[#212A33] flex items-center justify-center transition-all duration-200 ease-in-out ${favorites.has(hotel.id) ? 'opacity-100' : 'opacity-50 hover:opacity-100'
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

                  {/* галерея*/}
                  <div className="mb-[15px] overflow-hidden rounded-[18px] h-[170px] relative">
                    <div
                      className="w-full h-full"
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const total = hotel.images.length;
                        const ratio = (e.clientX - rect.left) / rect.width;
                        const idx = Math.min(Math.floor(ratio * total), total - 1);
                        setActiveSlides(prev => ({ ...prev, [hotel.id]: idx }));
                        const swiper = swiperInstances.current[hotel.id];
                        if (swiper && swiper.activeIndex !== idx) {
                          swiper.slideTo(idx, 150);
                        }
                      }}
                      onMouseLeave={() => {
                        setActiveSlides(prev => ({ ...prev, [hotel.id]: 0 }));
                        const swiper = swiperInstances.current[hotel.id];
                        if (swiper && swiper.activeIndex !== 0) {
                          swiper.slideTo(0, 200);
                        }
                      }}
                    >
                      <Swiper
                        modules={[Pagination,]}
                        spaceBetween={0}
                        slidesPerView={1}
                        allowTouchMove={false}



                        onSwiper={(swiper) => (swiperInstances.current[hotel.id] = swiper)}
                        onSlideChange={(swiper) => {
                          setActiveSlides(prev => ({ ...prev, [hotel.id]: swiper.activeIndex }));
                        }}
                        className="h-full"
                      >
                        {hotel.images.map((src, i) => (
                          <SwiperSlide key={i} className="h-full">
                            <img
                              src={src.trim()}
                              alt={`${hotel.name} ${i + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>

                    {/* точки */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
                      {hotel.images.map((_, i) => (
                        <span
                          key={i}
                          className={`block w-[6px] h-[6px] rounded-full ${i === activeIndex ? 'bg-white' : 'bg-[#ADB7C0]'
                            }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* название и адреса */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-[#212A33] text-[18px] font-medium mb-[7px]">{hotel.name}</h3>
                      <p className="text-[#adb7c0] text-[12px] font-medium mt-1">{hotel.address}</p>
                    </div>
                    <div className="ml-[10px] text-[12px] font-medium flex justify-center items-center w-[35px] h-[18px] rounded-[28px] bg-[#212A33] text-white leading-none">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
                        <path d="M9.15327 1.67326L10.3266 4.01993C10.4866 4.3466 10.9133 4.65993 11.2733 4.71993L13.3999 5.07326C14.7599 5.29993 15.0799 6.2866 14.0999 7.25993L12.4466 8.91326C12.1666 9.19326 12.0133 9.73326 12.0999 10.1199L12.5733 12.1666C12.9466 13.7866 12.0866 14.4133 10.6533 13.5666L8.65994 12.3866C8.29994 12.1733 7.70661 12.1733 7.33994 12.3866L5.34661 13.5666C3.91994 14.4133 3.05327 13.7799 3.42661 12.1666L3.89994 10.1199C3.98661 9.73326 3.83327 9.19326 3.55327 8.91326L1.89994 7.25993C0.926606 6.2866 1.23994 5.29993 2.59994 5.07326L4.72661 4.71993C5.07994 4.65993 5.50661 4.3466 5.66661 4.01993L6.83994 1.67326C7.47994 0.399928 8.51994 0.399928 9.15327 1.67326Z" />
                      </svg>
                      <span className="ml-[4px]">{hotel.badgeRating}</span>
                    </div>
                  </div>

                  {/* рейтинг цена */}
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 px-2 py-1.5 rounded-[10px] bg-gradient-to-br from-[#71D766] to-[#53B948]">
                        <RatingIcon />
                        <span className="text-[#F3F7FA] text-[12px] font-medium leading-[120%]">
                          {hotel.rating}
                        </span>
                      </div>
                      <p className="text-[#adb7c0] text-[11px] font-medium leading-[100%]">
                        {hotel.reviews} оценок
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[#212A33] text-[11px] font-medium mb-1">{hotel.nights}</p>
                      <p className="text-[#212A33] text-[24px] font-extrabold">{hotel.price}</p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </div>
  );
};

export default NearbyHotelsSlider;