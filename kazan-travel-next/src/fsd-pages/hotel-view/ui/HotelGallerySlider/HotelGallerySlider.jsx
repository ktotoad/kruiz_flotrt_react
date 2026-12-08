"use client";

import React, { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import LightGallery from 'lightgallery/react';
import lgZoom from 'lightgallery/plugins/zoom';
import lgThumbnail from 'lightgallery/plugins/thumbnail';

import 'swiper/css';
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';

import 'lightgallery/css/lg-thumbnail.css';



const slides = [
  {
    main: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
    thumb1: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg',
    thumb2: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
  },
  {
    main: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
    thumb1: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg',
    thumb2: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
  },
  {
    main: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
    thumb1: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg',
    thumb2: 'https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg',
  },
];

const HotelGallerySlider = () => {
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
    <div className="max-w-[920px] relative">
      <button
        onClick={handlePrev}
        className="cursor-pointer absolute left-[-25px] top-1/2 z-[100] w-[50px] h-[50px] rounded-[25px] bg-white shadow-[0_0_20px_0_rgba(33,42,51,0.12)] flex items-center justify-center text-[#212A33] -translate-y-1/2 transition-all duration-300 hover:bg-[#212A33] hover:text-white"
        aria-label="Previous"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={handleNext}
        className="cursor-pointer absolute right-[-25px] top-1/2 z-[100] w-[50px] h-[50px] rounded-[25px] bg-white shadow-[0_0_20px_0_rgba(33,42,51,0.12)] flex items-center justify-center text-[#212A33] -translate-y-1/2 transition-all duration-300 hover:bg-[#212A33] hover:text-white"
        aria-label="Next"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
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
          className="mb-8"
          style={{ position: 'relative', zIndex: '1' }}
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className="grid grid-cols-1 md:grid-cols-[570px_1fr] gap-1 h-[365px] rounded-[40px] overflow-hidden bg-white shadow-sm">
                <div className="h-full overflow-hidden group relative">
                  <a href={slide.main} data-src={slide.main} className="block h-full">
                    <img
                      src={slide.main}
                      alt={`Main view ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />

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
                </div>

                <div className="flex flex-col justify-between gap-1 h-full">
                  <div className="overflow-hidden group relative">
                    <a href={slide.thumb1} data-src={slide.thumb1} className="block h-full">
                      <img
                        src={slide.thumb1}
                        alt={`Detail ${index + 1}a`}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                        style={{ height: '182px' }}
                      />
                      
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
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
                  <div className="overflow-hidden group relative">
                    <a href={slide.thumb2} data-src={slide.thumb2} className="block h-full">
                      <img
                        src={slide.thumb2}
                        alt={`Detail ${index + 1}b`}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                        style={{ height: '182px' }}
                      />

                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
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
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </LightGallery>
    </div>
  );
};

export default HotelGallerySlider;