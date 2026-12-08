"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { CustomSwiper } from "@/shared/ui/swiper";
import { Navigation } from "swiper/modules";
import { SwiperSlide } from "swiper/react";
import { TourCardCompact } from "@/entities/tour-card-compact";
import Loader from "@/widgets/loader";
import { useDefaultHotTours } from "../model/useDefaultHotTours";
import styles from "./HotToursSlider.module.css";

export const HotToursSlider = forwardRef(function HotToursSlider(_props, ref) {
  const swiperRef = useRef(null);
  const { tours, isLoading, error } = useDefaultHotTours({ limit: 20 });

  useImperativeHandle(
    ref,
    () => ({
      slidePrev: () => swiperRef.current?.slidePrev(),
      slideNext: () => swiperRef.current?.slideNext(),
    }),
    [],
  );

  if (isLoading && tours.length === 0) {
    return (
      <div className={styles.loader}>
        <Loader variant="section" />
      </div>
    );
  }

  if (error && tours.length === 0) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!tours.length) {
    return <div className={styles.empty}>Пока нет горящих туров</div>;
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
        {tours.map((tour) => (
          <SwiperSlide key={tour.id}>
            <TourCardCompact tour={tour} />
          </SwiperSlide>
        ))}
      </CustomSwiper>
    </div>
  );
});

export default HotToursSlider;
