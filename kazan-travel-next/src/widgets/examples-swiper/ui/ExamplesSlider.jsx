"use client";

import React, { useRef, useEffect } from "react";
import { CustomSwiper } from "@/shared/ui/swiper";
import { Navigation, EffectCards } from "swiper/modules";
import { SwiperSlide } from "swiper/react";
import { SliderNextArrow, SliderPrevArrow } from "@/shared/ui/swiper-arrows";

const slides = [
  { img: "assets/img/examples/01.jpg", city: "Москва" },
  { img: "assets/img/examples/02.jpg", city: "Санкт-Петербург" },
  { img: "assets/img/examples/03.jpg", city: "Краснодар" },
  { img: "assets/img/examples/04.jpg", city: "Владивосток" },
  { img: "assets/img/examples/05.jpg", city: "Нижний Новгород" },
  { img: "assets/img/examples/06.jpg", city: "Йошкар-Ола" },
  { img: "assets/img/examples/01.jpg", city: "Москва" },
];

export const ExamplesSlider = () => {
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
  }, []);

  return (
    <div className="examples__wrap">
      <SliderPrevArrow ref={prevRef} />
      <div className="examples__slider slider-examples">
        <CustomSwiper
          className="slider-examples__swiper"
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
          slidesPerView={6}
          spaceBetween={16}
          parallax={true}
          autoHeight={true}
          speed={800}
          breakpoints={{
            320: {
              slidesPerView: "auto",
              centeredSlides: true,
              initialSlide: 1,
            },
            480: {
              slidesPerView: 3,
              centeredSlides: false,
              initialSlide: 0,
            },
            768: {
              slidesPerView: 4,
            },
            992: {
              slidesPerView: 5,
            },
            1024: {
              slidesPerView: 6,
            },
          }}
          modules={[Navigation, EffectCards]}
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index} className="slider-examples__slide">
              <a href="/detail" className="slider-examples__body">
                <div className="slider-examples__image">
                  <img src={slide.img} alt={slide.city} />
                </div>
                <div className="slider-examples__bottom">
                  <div className="slider-examples__text-block">
                    <h3 className="slider-examples__title title-s">
                      {slide.city}
                    </h3>
                    <p className="slider-examples__text text-m">
                      от <span className="js_price">3 034</span> ₽
                    </p>
                  </div>
                  <div className="slider-examples__icon">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.33652 14C4.31086 14 4.28461 13.9994 4.25894 13.9971C3.9661 13.9743 3.69893 13.8256 3.52568 13.5882L2.30533 11.9151C2.27617 11.8749 2.24117 11.8399 2.20092 11.8101L0.409477 10.4912C0.173225 10.3174 0.0250561 10.0496 0.00288915 9.75678C-0.0192778 9.46453 0.0868902 9.17694 0.294559 8.96986C0.603146 8.66185 1.0599 8.57552 1.45891 8.74994L2.81576 9.34261L5.57437 6.37049C5.62337 6.31741 5.62337 6.25674 5.61929 6.22582C5.61462 6.19491 5.59829 6.13716 5.53529 6.09924L0.788649 3.58679C0.488812 3.40654 0.306226 3.12479 0.267142 2.8022C0.227475 2.47845 0.33656 2.16111 0.566979 1.93069C0.792732 1.70494 1.1124 1.60985 1.42449 1.67985L8.36099 3.1487C8.42457 3.1627 8.48816 3.14287 8.53074 3.09795L11.0187 0.455421C11.2847 0.173668 11.7327 0.00799929 12.2484 0.000415864C12.7757 -0.00950092 13.2727 0.158501 13.558 0.444338C13.8426 0.729008 14.0083 1.21901 14.0007 1.75394C13.9931 2.26961 13.8281 2.71762 13.5469 2.98362C13.5469 2.98362 13.5469 2.98362 13.5463 2.98362L10.8968 5.4809C10.8495 5.52523 10.8297 5.59057 10.8443 5.65182L12.4397 12.6682C12.5138 12.9821 12.421 13.3093 12.1906 13.5397C11.962 13.7684 11.6469 13.8775 11.3244 13.8407C11.0029 13.8028 10.7212 13.6232 10.5514 13.3472L7.89723 8.44135C7.87157 8.40052 7.81382 8.38418 7.7829 8.3801C7.75198 8.3766 7.69248 8.3766 7.63998 8.4256L4.67311 11.1836L5.26579 12.5411C5.4402 12.9407 5.35387 13.3974 5.04587 13.706C4.85686 13.895 4.60194 14 4.33652 14Z"
                        fill="#ADB7C0"
                      />
                    </svg>
                  </div>
                </div>
              </a>
            </SwiperSlide>
          ))}
        </CustomSwiper>
      </div>
      <SliderNextArrow ref={nextRef} />
    </div>
  );
};
