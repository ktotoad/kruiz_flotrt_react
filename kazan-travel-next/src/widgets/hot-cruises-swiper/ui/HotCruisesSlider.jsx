"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { CustomSwiper } from "@/shared/ui/swiper";
import { Navigation } from "swiper/modules";
import { SwiperSlide } from "swiper/react";
import { CruiseCardCompact } from "@/entities/cruise-card-compact";
import Loader from "@/widgets/loader";
import { useDefaultHotCruises } from "../model/useDefaultHotCruises";
import styles from "./HotCruisesSlider.module.css";

export const HotCruisesSlider = forwardRef(function HotCruisesSlider(
  _props,
  ref,
) {
  const swiperRef = useRef(null);
  const { cruises, isLoading, error } = useDefaultHotCruises({ limit: 20 });

  useImperativeHandle(
    ref,
    () => ({
      slidePrev: () => swiperRef.current?.slidePrev(),
      slideNext: () => swiperRef.current?.slideNext(),
    }),
    [],
  );

  if (isLoading && cruises.length === 0) {
    return (
      <div className={styles.loader}>
        <Loader variant="section" />
      </div>
    );
  }

  if (error && cruises.length === 0) {
    return (
      <div className={styles.error}>
        {error.message || "Не удалось загрузить круизы"}
      </div>
    );
  }

  if (!cruises.length) {
    return <div className={styles.empty}>Пока нет круизов</div>;
  }

  return (
    <div className={`${styles.wrap} ${styles.swiper}`}>
      <CustomSwiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        observer={true}
        observeParents={true}
        spaceBetween={40}
        slidesPerView={4}
        speed={600}
        /* Отступы по краям, чтобы стрелочки фото-слайдера крайних
           карточек (вылезающие на 15px) не обрезались краем swiper. */
        slidesOffsetBefore={20}
        slidesOffsetAfter={20}
        breakpoints={{
          320: { slidesPerView: 1.1, spaceBetween: 24, slidesOffsetBefore: 16, slidesOffsetAfter: 16 },
          576: { slidesPerView: 1.6, spaceBetween: 28, slidesOffsetBefore: 16, slidesOffsetAfter: 16 },
          768: { slidesPerView: 2, spaceBetween: 32, slidesOffsetBefore: 20, slidesOffsetAfter: 20 },
          992: { slidesPerView: 3, spaceBetween: 36, slidesOffsetBefore: 20, slidesOffsetAfter: 20 },
          1200: { slidesPerView: 4, spaceBetween: 40, slidesOffsetBefore: 20, slidesOffsetAfter: 20 },
        }}
        modules={[Navigation]}
      >
        {cruises.map((cruise) => (
          <SwiperSlide key={cruise.id}>
            <CruiseCardCompact cruise={cruise} />
          </SwiperSlide>
        ))}
      </CustomSwiper>
    </div>
  );
});

export default HotCruisesSlider;
