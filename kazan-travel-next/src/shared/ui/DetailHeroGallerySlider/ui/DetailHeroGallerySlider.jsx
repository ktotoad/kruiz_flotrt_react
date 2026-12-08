"use client";

import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import LightGallery from "lightgallery/react";
import lgZoom from "lightgallery/plugins/zoom";
import lgThumbnail from "lightgallery/plugins/thumbnail";

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import styles from "./DetailHeroGallerySlider.module.css";
import "swiper/css";

/**
 * Галерея с главным изображением и превью. Рендерится только при наличии images —
 * дефолтные картинки не показываются, чтобы не было мигания при подгрузке данных.
 */
const DetailHeroGallerySlider = ({ images = [] }) => {
  if (!images?.length) {
    return null;
  }

  const displayImages = images;

  const swiperRef = useRef(null);

  const handlePrev = () => {
    if (swiperRef.current?.swiper) {
      swiperRef.current.swiper.slidePrev();
    }
  };

  const handleNext = () => {
    if (swiperRef.current?.swiper) {
      swiperRef.current.swiper.slideNext();
    }
  };

  return (
    <>
      <div className={styles.container}>
        <button
          onClick={handlePrev}
          className={`${styles.navBtn} ${styles.navBtnPrev}`}
          aria-label="Previous"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={styles.navIcon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          onClick={handleNext}
          className={`${styles.navBtn} ${styles.navBtnNext}`}
          aria-label="Next"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={styles.navIcon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
        <LightGallery
          speed={500}
          download={true}
          zoom={true}
          thumbnail={true}
          plugins={[lgZoom, lgThumbnail]}
          selector="a"
          mobileSettings={{
            showCloseIcon: true,
            download: true,
          }}
        >
          <Swiper
            ref={swiperRef}
            modules={[Navigation]}
            spaceBetween={20}
            slidesPerView={1}
            className={styles.slider}
          >
            {displayImages.map((slide, index) => {
              const hasThumbs = slide.thumb1 && slide.thumb2;
              return (
              <SwiperSlide key={index}>
                <div className={`${styles.slideGrid} ${!hasThumbs ? styles.slideGridSingle : ""}`}>
                  <div className={`${styles.mainImageContainer} ${!hasThumbs ? styles.mainImageFull : ""}`}>
                    <a href={slide.main} data-src={slide.main} className="group relative block w-full h-full">
                      <img
                        src={slide.main}
                        alt={`Main view ${index + 1}`}
                        className={styles.mainImage}
                        loading="lazy"
                      />

                      <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-7 h-7 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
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
                  </div>

                  {hasThumbs && (
                  <div className={styles.thumbsContainer}>
                    <div className={styles.thumbContainer}>
                      <a href={slide.thumb1} data-src={slide.thumb1} className="group relative block w-full h-full">
                        <img
                          src={slide.thumb1}
                          alt={`Detail ${index + 1}a`}
                          className={styles.thumbImage}
                          loading="lazy"
                        />

                        <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-7 h-7 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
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
                    </div>
                    <div className={styles.thumbContainer}>
                      <a href={slide.thumb2} data-src={slide.thumb2} className="group relative block w-full h-full">
                        <img
                          src={slide.thumb2}
                          alt={`Detail ${index + 1}b`}
                          className={styles.thumbImage}
                          loading="lazy"
                        />

                        <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-7 h-7 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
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
                    </div>
                  </div>
                  )}
                </div>
              </SwiperSlide>
              );
            })}
          </Swiper>
        </LightGallery>
      </div>
    </>
  );
};

export default DetailHeroGallerySlider;
