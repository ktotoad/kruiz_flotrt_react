"use client";

import {useRef} from 'react'
import { CustomSwiper} from '@/shared/ui/swiper';
import { Autoplay, EffectCards } from 'swiper/modules';
import {SwiperSlide} from "swiper/react";

// Массив изображений (можно вынести в config или фетчить через React Query, если динамично)
const slides = [
    { src: 'assets/img/main/slider_img_1.jpg', alt: 'Slide 1' },
    { src: 'assets/img/main/slider_img_2.jpeg', alt: 'Slide 2' },
    { src: 'assets/img/main/slider_img_3.webp', alt: 'Slide 3' },
    { src: 'assets/img/main/slider_img_4.webp', alt: 'Slide 4' },
    
];

export const HeroSlider = () => {
    return (
        <div className="main__slider-block">
            <div className="main__slider slider-main">
                <CustomSwiper
                    className="slider-main__swiper swiper"
                    observer={true}
                    observeParents={true}
                    slidesPerView={1}
                    spaceBetween={0}
                    speed={800}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false,
                    }}
                    effect="cards"
                    cardsEffect={{
                        perSlideOffset: 10,
                        perSlideRotate: 30,
                    }}
                    modules={[Autoplay, EffectCards]}
                >
                    {slides.map((slide, index) => (
                        <SwiperSlide key={index} className="slider-main__slide swiper-slide">
                            <div className="slider-main__body">
                                <div className="slider-main__image">
                                    <img src={slide.src} alt={slide.alt} />
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </CustomSwiper>
            </div>
        </div>
    );
};