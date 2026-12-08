import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import LightGallery from "lightgallery/react";
import lgZoom from "lightgallery/plugins/zoom";
import lgThumbnail from "lightgallery/plugins/thumbnail";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";

const Slider = (props) => {
  const {
    className = "",
    cabinImages = [
      "https://i.broni.travel/img/5610/374429.jpeg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
    ],
  } = props;
  const [activeSlide, setActiveSlide] = useState(0);
  const images = Array.isArray(cabinImages)
    ? cabinImages
      .map((img) =>
        typeof img === "string" ? img : img?.path || img?.url || img?.filename
      )
      .filter(Boolean)
    : [];

  if (images.length === 0) return null;

  return (
    <div className={`room-card-gallery relative bg-[#F3F7FA] rounded-xl h-[160px] ${className}`}>
      <div className="w-full h-full">
        <LightGallery
          elementClassNames="w-full h-full block"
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
            modules={[Pagination]}
            spaceBetween={0}
            slidesPerView={1}
            allowTouchMove={true}
            simulateTouch={true}
            grabCursor={true}
            onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
            className="h-full"
          >
            {images.map((src, i) => (
              <SwiperSlide key={i} className="h-full">
                <a href={src} data-src={src} className="block w-full h-full">
                  <img
                    src={src}
                    alt={`Номер ${i + 1}`}
                    className="w-full h-full object-cover rounded-xl cursor-zoom-in"
                  />
                </a>
              </SwiperSlide>
            ))}
          </Swiper>
        </LightGallery>
      </div>

      {/* Точки пагинации */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
        {images.map((_, i) => (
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

export default Slider;
