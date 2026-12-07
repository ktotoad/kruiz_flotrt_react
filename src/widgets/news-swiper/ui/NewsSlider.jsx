import React, { useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CustomSwiper } from "@/shared/ui/swiper";
import { SliderPrevArrow, SliderNextArrow } from "@/shared/ui/swiper-arrows";
import { SwiperSlide } from "swiper/react";
import { EffectCards, Navigation } from "swiper/modules";
import { useNewsFilterStore } from "../model/useNewsFilterStore";
import { useNews } from "@/shared/api/hooks/useNews";

/**
 * Форматирует дату в формат "29 авг 2025"
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const months = [
    'янв', 'фев', 'мар', 'апр', 'май', 'июн',
    'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'
  ];
  
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  
  return `${day} ${month} ${year}`;
};

/**
 * Получает URL изображения или заглушку
 */
const getImageUrl = (photoUrl) => {
  if (photoUrl) {
    // Если URL относительный, добавляем базовый путь
    if (photoUrl.startsWith('/')) {
      return photoUrl;
    }
    return photoUrl;
  }
  // Заглушка если нет изображения
  return '/assets/img/news/default.jpg';
};

export const NewsSlider = () => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);
  const { activeCategory } = useNewsFilterStore();
  const navigate = useNavigate();
  
  // Загружаем новости из API
  // activeCategory может быть 'all' или ID категории (строка)
  const { data, isLoading, error } = useNews({
    category: activeCategory !== 'all' ? parseInt(activeCategory) : undefined,
  });

  // Преобразуем данные из API в формат для слайдера
  const slides = useMemo(() => {
    if (!data?.results) return [];
    
    return data.results.map((news) => ({
      id: news.id,
      category: news.category?.id || null,
      categoryName: news.category?.name || '',
      date: formatDate(news.date),
      title: news.title,
      img: getImageUrl(news.photo_url),
      photo_url: news.photo_url,
      preview_description: news.preview_description,
      // Сохраняем полные данные для модального окна
      fullData: news,
    }));
  }, [data]);

  // Фильтрация слайдов по категории (уже делается на сервере, но оставляем для совместимости)
  const filteredSlides = useMemo(() => {
    if (activeCategory === "all") return slides;
    return slides.filter((slide) => slide.category?.toString() === activeCategory);
  }, [slides, activeCategory]);

  const handleSlideClick = (slide) => {
    // Переход на страницу детального просмотра новости
    navigate(`/news/${slide.id}`);
  };

  // Обработчики для кнопок навигации
  const handlePrevClick = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev();
    }
  };

  const handleNextClick = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  useEffect(() => {
    if (swiperRef.current && prevRef.current && nextRef.current) {
      const swiper = swiperRef.current;
      swiper.params.navigation.prevEl = prevRef.current;
      swiper.params.navigation.nextEl = nextRef.current;

      swiper.navigation.init();
      swiper.navigation.update();
    }
  }, [filteredSlides]); // Обновляем навигацию при изменении слайдов

  // Показываем загрузку
  if (isLoading) {
    return (
      <div className="news__wrap">
        <div className="news__loading" style={{ textAlign: 'center', padding: '40px' }}>
          Загрузка новостей...
        </div>
      </div>
    );
  }

  // Показываем ошибку
  if (error) {
    return (
      <div className="news__wrap">
        <div className="news__error" style={{ textAlign: 'center', padding: '40px', color: 'red' }}>
          Ошибка загрузки новостей: {error.message}
        </div>
      </div>
    );
  }

  // Если нет новостей
  if (!filteredSlides || filteredSlides.length === 0) {
    return (
      <div className="news__wrap">
        <div className="news__empty" style={{ textAlign: 'center', padding: '40px' }}>
          Новостей пока нет
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="news__wrap">
        <SliderPrevArrow 
          ref={prevRef} 
          className="slider-news__prev"
          onClick={handlePrevClick}
          style={{ cursor: 'pointer' }}
        />

        <div className="news__slider slider-news">
          <CustomSwiper
            className="slider-news__swiper"
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
            }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onInit={(swiper) => {
              if (prevRef.current && nextRef.current) {
                swiper.params.navigation.prevEl = prevRef.current;
                swiper.params.navigation.nextEl = nextRef.current;
                swiper.navigation.init();
              }
              swiper.navigation.update();
            }}
            observer={true}
            observeParents={true}
            slidesPerView={3}
            spaceBetween={60}
            parallax={true}
            speed={800}
            breakpoints={{
              320: {
                slidesPerView: "auto",
                centeredSlides: true,
                initialSlide: 1,
                spaceBetween: 10,
              },
              480: {
                slidesPerView: 2,
                centeredSlides: false,
                initialSlide: 0,
                spaceBetween: 20,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 30,
              },
              992: {
                spaceBetween: 40,
              },
              1024: {
                spaceBetween: 60,
              },
            }}
            modules={[Navigation, EffectCards]}
          >
            {filteredSlides.map((slide) => (
              <SwiperSlide key={slide.id} className="slider-news__slide">
                <div
                  className="slider-news__body"
                  onClick={() => handleSlideClick(slide)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="slider-news__text-block">
                    <div className="slider-news__type">{slide.categoryName || 'Новость'}</div>
                    <div className="slider-news__date">{slide.date}</div>
                  </div>
                  <h3 className="slider-news__title title-m">{slide.title}</h3>
                  <div className="slider-news__image">
                    <img src={slide.img} alt={slide.title} />
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </CustomSwiper>
        </div>

        <SliderNextArrow 
          ref={nextRef} 
          className="slider-news__next"
          onClick={handleNextClick}
          style={{ cursor: 'pointer' }}
        />
      </div>
    </>
  );
};
