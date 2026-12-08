"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import LightGallery from "lightgallery/react";
import lgZoom from "lightgallery/plugins/zoom";
import lgThumbnail from "lightgallery/plugins/thumbnail";

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";

import styled from "./RoomSwiper.module.css";

const RoomSwiper = ({ images = [] }) => {
  // Если images не переданы или пусты, используем fallback
  const displayImages = images.length > 0 ? images : [
    "https://i.broni.travel/img/5610/374429.jpeg",
    "https://i.broni.travel/img/5610/374429.jpeg",
    "https://i.broni.travel/img/5610/374429.jpeg",
    "https://i.broni.travel/img/5610/374429.jpeg",
  ];

  return (
    <div className={styled.swiper}>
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
      <div className="room-card-gallery relative bg-[#F3F7FA] rounded-xl h-[160px]">
        
          <Swiper
            modules={[Pagination]}
            spaceBetween={0}
            slidesPerView={1}
            pagination={{
              clickable: true,
              el: ".room-gallery-pagination",
              bulletClass: "room-gallery-bullet",
              bulletActiveClass: "room-gallery-bullet-active",
            }}
            className="room-gallery-slider w-full h-full rounded-xl"
          >
            {displayImages.map((src, index) => (
              <SwiperSlide
                key={index}
                className="flex items-center justify-center"
              >
                <a href={src} data-src={src}>
                  <img
                    src={src}
                    alt={`Номер ${index + 1}`}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </a>
              </SwiperSlide>
            ))}
          </Swiper>
        
        <div className="room-gallery-pagination"></div>
      </div>
      </LightGallery>
    </div>
  );
};

export default RoomSwiper;
