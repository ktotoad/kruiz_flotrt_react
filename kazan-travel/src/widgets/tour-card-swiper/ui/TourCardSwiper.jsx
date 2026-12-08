import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CustomSwiper } from "@/shared/ui/swiper";
import { Navigation, EffectCards } from "swiper/modules";
import { SwiperSlide } from "swiper/react";
import LightGallery from "lightgallery/react";
import lgZoom from "lightgallery/plugins/zoom";
import lgThumbnail from "lightgallery/plugins/thumbnail";

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import "./TourCardSwiper.css";
const fallbackSlides = [
  { img: "/assets/img/tours/01.png" },
  { img: "/assets/img/tours/02.png" },
  { img: "/assets/img/tours/01.png" },
  { img: "/assets/img/tours/02.png" },
  { img: "/assets/img/tours/01.png" },
  { img: "/assets/img/tours/02.png" },
  { img: "/assets/img/tours/01.png" },
  { img: "/assets/img/tours/02.png" },
];

export const TourCardSwiper = ({ images, className = "" }) => {
  const slides =
    Array.isArray(images) && images.length > 0
      ? images.filter(Boolean).map((img) => ({ img }))
      : fallbackSlides;

  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);
  useEffect(() => {
    if (swiperRef.current && prevRef.current && nextRef.current) {
      const swiper = swiperRef.current;
      swiper.params.navigation.prevEl = prevRef.current;
      swiper.params.navigation.nextEl = nextRef.current;

      swiper.navigation.init();
      swiper.navigation.update();
    }
  }, [slides]);

  return (
    <>
      <div className={`card__swiper-wrapper ${className}`}>
        {slides.length > 1 && (
          <button
            ref={prevRef}
            className="card__swiper-button button-prev swiperButtonPrev"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.5752 16.6L7.14186 11.1667C6.50019 10.525 6.50019 9.47499 7.14186 8.83333L12.5752 3.39999"
                stroke="#212A33"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
            </svg>
          </button>
        )}
        <LightGallery
          speed={500}
          download={true}
          zoom={true}
          thumbnail={false}
          plugins={[lgZoom, lgThumbnail]}
          selector="a"
          mobileSettings={{
            showCloseIcon: true,
            download: true,
          }}
        >
          <CustomSwiper
            className="card__swiper"
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
            }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onInit={(swiper) => {
              swiper.navigation.update();
            }}
            observer={true}
            observeParents={true}
            slidesPerView={slides.length == 1 ? 1 : 2}
            spaceBetween={2}
            parallax={true}
            speed={800}
            modules={[Navigation, EffectCards]}
          >
            {slides.map((slide, index) => (
              <SwiperSlide key={index} className="card__swiper-slide relative">
                <a
                  href={slide.img}
                  data-src={slide.img}
                  className="card__swiper__body group"
                >
                  <img className="card__swiper__image" src={slide.img} />
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-8 h-8 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                </a>
              </SwiperSlide>
            ))}
          </CustomSwiper>
        </LightGallery>
        {slides.length > 1 && (
          <button
            ref={nextRef}
            className="card__swiper-button button-next swiperButtonNext"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.4248 16.6L12.8581 11.1667C13.4998 10.525 13.4998 9.47499 12.8581 8.83333L7.4248 3.39999"
                stroke="#212A33"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
            </svg>
          </button>
        )}
      </div>
    </>
  );
};
