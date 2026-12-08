// components/HotelMap/HotelMap.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { YMaps, Map } from '@iminside/react-yandex-maps';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

const HotelMap = ({ hotels, onHotelHover, hoveredHotelId, onHotelClick }) => {
    const [activeHotel, setActiveHotel] = useState(null);
    const [ymapsInstance, setYmapsInstance] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);
    const [isPopupClosing, setIsPopupClosing] = useState(false);
    const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
    const clustererRef = useRef(null);
    const timeoutRef = useRef(null);
    const mapContainerRef = useRef(null);

    const defaultCenter = [55.7887, 49.1221]; // Казань
    const defaultZoom = 13;

    // Функция для получения позиции маркера 
    const getMarkerScreenPosition = useCallback((hotelId) => {
        if (!mapContainerRef.current) return null;

        const markerElement = mapContainerRef.current.querySelector(`.hotel-price-marker[data-hotel-id="${hotelId}"]`);
        if (!markerElement) return null;

        const markerRect = markerElement.getBoundingClientRect();
        const containerRect = mapContainerRef.current.getBoundingClientRect();

        // Позиционируем попап
        return {
            x: markerRect.left - containerRect.left + markerRect.width / 2,
            y: markerRect.top - containerRect.top - 5
        };
    }, []);

    // Открытие попапа
    const handleOpenPopup = useCallback((hotel) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        const position = getMarkerScreenPosition(hotel.id);
        if (position) {
            setPopupPosition(position);
            setActiveHotel(hotel);
            setIsPopupClosing(false);
        }
    }, [getMarkerScreenPosition]);

    // Закрытие попапа
    const handleClosePopup = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        setIsPopupClosing(true);
        setTimeout(() => {
            setActiveHotel(null);
            setIsPopupClosing(false);
        }, 150);
    }, []);

    // Создание кластеризатора с метками
    useEffect(() => {
        if (!ymapsInstance || !mapInstance || !hotels.length) return;

        if (clustererRef.current) {
            mapInstance.geoObjects.remove(clustererRef.current);
        }

        // Кастомный layout для меток с ценами
        const PriceLayout = ymapsInstance.templateLayoutFactory.createClass(
            `<div class="hotel-price-marker" data-hotel-id="{{ properties.hotelId }}">
                <div class="hotel-price-marker__content">{{ properties.price }}</div>
            </div>`,
            {
                build: function () {
                    PriceLayout.superclass.build.call(this);
                }
            }
        );

        // Кастомный layout для кластера
        const ClusterLayout = ymapsInstance.templateLayoutFactory.createClass(
            `<div class="hotel-cluster">
                <div class="hotel-cluster__content">
                    <span class="hotel-cluster__count">{{ properties.geoObjects.length }}</span>
                </div>
            </div>`
        );

        const clusterer = new ymapsInstance.Clusterer({
            clusterIconLayout: ClusterLayout,
            clusterIconShape: {
                type: 'Rectangle',
                coordinates: [[-30, -30], [30, 30]]
            },
            groupByCoordinates: false,
            clusterDisableClickZoom: false,
            clusterHideIconOnBalloonOpen: false,
            geoObjectHideIconOnBalloonOpen: false,
            minClusterSize: 2,
            gridSize: 80
        });

        const placemarks = hotels.map((hotel) => {
            const placemark = new ymapsInstance.Placemark(
                hotel.coordinates,
                {
                    price: hotel.price,
                    hotelId: hotel.id,
                    hotelData: hotel
                },
                {
                    iconLayout: PriceLayout,
                    iconShape: {
                        type: 'Rectangle',
                        coordinates: [[-70, -60], [70, 20]]
                    },
                    hintHideTimeout: 0,
                    hintLayout: ymapsInstance.templateLayoutFactory.createClass('')
                }
            );

            // Добавляем события наведения
            placemark.events
                .add('mouseenter', () => {
                    onHotelHover?.(hotel.id);
                    handleOpenPopup(hotel);
                })
                .add('mouseleave', () => {
                    onHotelHover?.(null);
                    timeoutRef.current = setTimeout(() => {
                        handleClosePopup();
                    }, 150);
                })
                .add('click', (e) => {
                    e.preventDefault();
                    handleOpenPopup(hotel);
                    onHotelClick?.(hotel);
                });

            return placemark;
        });

        clusterer.add(placemarks);

        // Клик по кластеру зум
        clusterer.events.add('click', (e) => {
            const target = e.get('target');
            if (target.getGeoObjects) {
                const bounds = target.getBounds();
                mapInstance.setBounds(bounds, {
                    checkZoomRange: true,
                    duration: 300
                });
            }
        });

        mapInstance.geoObjects.add(clusterer);
        clustererRef.current = clusterer;

        return () => {
            if (clustererRef.current && mapInstance) {
                mapInstance.geoObjects.remove(clustererRef.current);
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [ymapsInstance, mapInstance, hotels, handleOpenPopup, handleClosePopup, onHotelHover, onHotelClick]);

    // Обновляем стили меток при hover
    useEffect(() => {
        if (!clustererRef.current) return;

        const updateMarkerStyles = () => {
            const markers = document.querySelectorAll('.hotel-price-marker');
            markers.forEach((marker) => {
                const hotelId = parseInt(marker.dataset.hotelId);
                const isActive = activeHotel?.id === hotelId;
                const isHovered = hoveredHotelId === hotelId;

                marker.classList.toggle('hotel-price-marker--active', isActive);
                marker.classList.toggle('hotel-price-marker--hovered', isHovered);
            });
        };

        requestAnimationFrame(updateMarkerStyles);
    }, [hoveredHotelId, activeHotel]);

    const handleApiLoad = (ymaps) => {
        setYmapsInstance(ymaps);
    };

    const handleMapLoad = (map) => {
        setMapInstance(map);
    };

    const handleZoomIn = () => {
        if (mapInstance) {
            mapInstance.setZoom(mapInstance.getZoom() + 1, { duration: 200 });
        }
    };

    const handleZoomOut = () => {
        if (mapInstance) {
            mapInstance.setZoom(mapInstance.getZoom() - 1, { duration: 200 });
        }
    };

    const [isFullscreen, setIsFullscreen] = useState(false);

    const checkFullscreen = useCallback(() => {
        const isFs = document.fullscreenElement === mapContainerRef.current;
        setIsFullscreen(isFs);
    }, []);

    const handleToggleFullscreen = () => {
        if (!mapContainerRef.current) return;

        if (isFullscreen) {
            document.exitFullscreen?.();
        } else {
            mapContainerRef.current.requestFullscreen?.();
        }
    };

    useEffect(() => {
        const onFullscreenChange = () => checkFullscreen();
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, [checkFullscreen]);



    return (
        <div
            ref={mapContainerRef}
            className="relative w-full h-full min-h-[600px] rounded-2xl overflow-hidden"
        >
            {/* стили на карте яндекс*/}
            <style>{`
                /* маркер с ценой на карте */
                .hotel-price-marker {
                    position: relative;
                    cursor: pointer;
                    transition: transform 0.15s ease, z-index 0s;
                    z-index: 1;
                    pointer-events: auto !important;
                }
                
                .hotel-price-marker:hover,
                .hotel-price-marker--hovered,
                .hotel-price-marker--active {
                    transform: scale(1.2);
                    z-index: 1000 !important;
                }

                
                .hotel-price-marker__content {
                    width: max-content;
                    background: #FFFFFF;
                    border-radius: 8px 8px 8px 8px;
                    box-shadow: 0px 4px 24px 0px rgba(0, 0, 0, 0.25);
                    padding: 6px 10px;
                    color: #212A33;
                    font-weight: 900;
                    font-size: 12px;
                    line-height: 120%;
                    text-align: center;
                    white-space: nowrap;
                    transition: all 0.15s ease;
                    pointer-events: none;
                }
                
                .hotel-price-marker:hover .hotel-price-marker__content,
                .hotel-price-marker--hovered .hotel-price-marker__content,
                .hotel-price-marker--active .hotel-price-marker__content {
                    background: #212A33;
                    color: #FFFFFF;
                }

                /* кластер */
                .hotel-cluster {
                    cursor: pointer;
                    transition: transform 0.2s ease;
                }
                
                .hotel-cluster:hover {
                    transform: scale(1.1);
                }
                
                .hotel-cluster__content {
                    width: 40px;
                    height: 40px;
                    background: #212A33;
                    border-radius: 50%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    transform: translate(-50%, -50%);
                    transition: all 0.2s ease;
                }
                
                .hotel-cluster:hover .hotel-cluster__content {
                    width: 65px;
                    height: 65px;
                    box-shadow: 0px 6px 30px 0px rgba(0, 0, 0, 0.35);
                }
                
                .hotel-cluster__count {
                    color: #FFFFFF;
                    font-weight: 700;
                    font-size: 14px;
                    line-height: 1;
                }
                
                .hotel-cluster__label {
                    color: rgba(255, 255, 255, 0.8);
                    font-weight: 600;
                    font-size: 9px;
                    line-height: 1;
                    margin-top: 2px;
                }

                /* анимация попап */
                @keyframes popupSlideIn {
                    0% {
                        opacity: 0;
                        transform: translate(-50%, -100%) translateY(-10px) scale(0.95);
                    }
                    100% {
                        opacity: 1;
                        transform: translate(-50%, -100%) translateY(0) scale(1);
                    }
                }
                
                @keyframes popupSlideOut {
                    0% {
                        opacity: 1;
                        transform: translate(-50%, -100%) translateY(0) scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(-50%, -100%) translateY(-10px) scale(0.95);
                    }
                }
                
                .hotel-popup {
                    animation: popupSlideIn 0.15s ease-out forwards;
                }
                
                .hotel-popup--closing {
                    animation: popupSlideOut 0.15s ease-in forwards;
                }

                .ymaps-2-1-79-map-copyrights-promo,
                .ymaps-2-1-79-copyright {
                    display: none !important;
                }
            `}</style>

            <YMaps
                query={{
                    lang: 'ru_RU',
                    load: 'package.full'
                }}
            >
                <Map
                    defaultState={{
                        center: defaultCenter,
                        zoom: defaultZoom,
                        controls: []
                    }}
                    width="100%"
                    height="100%"
                    onLoad={handleApiLoad}
                    instanceRef={handleMapLoad}
                    modules={[
                        'templateLayoutFactory',
                        'Clusterer',
                        'geoObject.addon.hint'
                    ]}
                    options={{
                        suppressMapOpenBlock: true
                    }}
                />
            </YMaps>



            {/* Кнопка "Развернуть / Свернуть карту" */}
            <button
                onClick={handleToggleFullscreen}
                className="absolute left-4 top-4 w-11 h-11 bg-white flex items-center justify-center 
             hover:bg-[#F2F4F5] active:bg-[#E4E7EB]
             transition-colors duration-100 rounded-xl shadow-lg z-10"
                aria-label={isFullscreen ? "Свернуть карту" : "Развернуть карту"}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className="text-[#001A34]"
                >
                    <path d="M2.583 7.166c.69 0 1.25.56 1.25 1.25v3.75h3.75a1.25 1.25 0 0 1 0 2.5h-5c-.69 0-1.25-.56-1.25-1.25v-5c0-.69.56-1.25 1.25-1.25m10.833-5.833c.69 0 1.25.56 1.25 1.25v5a1.25 1.25 0 0 1-2.5 0v-3.75h-3.75a1.25 1.25 0 0 1 0-2.5z" />
                </svg>
            </button>

            {/* кнопочки зума */}
            <div className="absolute right-4 top-4 flex flex-col overflow-hidden rounded-xl shadow-lg">
                <button
                    onClick={handleZoomIn}
                    className="w-11 h-11 bg-white flex items-center justify-center 
                               hover:bg-[#F2F4F5] active:bg-[#E4E7EB]
                               transition-colors duration-100 border-b border-[#E4E7EB]"
                    aria-label="Увеличить"
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M10 4V16M4 10H16" stroke="#001A34" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </button>
                <button
                    onClick={handleZoomOut}
                    className="w-11 h-11 bg-white flex items-center justify-center 
                               hover:bg-[#F2F4F5] active:bg-[#E4E7EB]
                               transition-colors duration-100"
                    aria-label="Уменьшить"
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M4 10H16" stroke="#001A34" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </button>
            </div>

            {/* Popup карточка */}
            {activeHotel && (
                <HotelMapPopup
                    hotel={activeHotel}
                    isClosing={isPopupClosing}
                    position={popupPosition}
                    onMouseEnter={() => {

                        if (timeoutRef.current) {
                            clearTimeout(timeoutRef.current);
                        }
                    }}
                    onMouseLeave={() => {

                        timeoutRef.current = setTimeout(() => {
                            handleClosePopup();
                        }, 150);
                    }}
                />
            )}



            {/* лоадер */}
            {!ymapsInstance && (
                <div className="absolute inset-0 bg-[#F3F7FA] flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-[3px] border-[#00D5FF] border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm font-medium text-[#8A94A6]">Загрузка карты...</span>
                    </div>
                </div>
            )}
        </div>
    );
};

// popup компонент янднекс карт
const RatingIcon = () => (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
        <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
    </svg>
);

const HotelMapPopup = ({ hotel, isClosing, position, onMouseEnter, onMouseLeave, isFavorite, onToggleFavorite }) => {
    const [activeSlide, setActiveSlide] = useState(0);
    const swiperRef = useRef(null);
    return (
        <div
            className={`absolute z-50 hotel-popup ${isClosing ? 'hotel-popup--closing' : ''}`}
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                transform: 'translate(-50%, -100%)'
            }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-[380px] border border-[#E8EDF2] relative">
                {/* Кнопка избранново */}
                <div className="absolute z-10 top-0 right-0 w-[45px] h-[45px] flex items-center justify-center">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(hotel.id);
                        }}
                        className={`w-[24px] h-[24px] rounded-[10px] bg-[#212A33] flex items-center justify-center transition-all duration-200 ease-in-out ${isFavorite ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}
                        aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
                    >
               
                           <svg
                    width="18" 
                    height="18" 
                    viewBox="0 0 18 18" 
                    fill="none"
                    className="transition-colors duration-200"
                     xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605V15.4605Z" 
                          fill={isFavorite ? "#FF4D4D" : "#FFFFFF"}
                        stroke={isFavorite ? "#FF4D4D" : "#FFFFFF"}
                        stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    </button>
                </div>

                <div className="flex">
                    {/* левая часть галерея */}
                    <div className="relative w-32 flex-shrink-0 overflow-hidden rounded-l-lg">
                        <div
                            className="w-full h-full"
                            onMouseMove={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const total = hotel.images?.length || 1;
                                const ratio = (e.clientX - rect.left) / rect.width;
                                const idx = Math.min(Math.floor(ratio * total), total - 1);
                                setActiveSlide(idx);
                                const swiper = swiperRef.current;
                                if (swiper && swiper.activeIndex !== idx) {
                                    swiper.slideTo(idx, 150);
                                }
                            }}
                            onMouseLeave={() => {
                                setActiveSlide(0);
                                const swiper = swiperRef.current;
                                if (swiper && swiper.activeIndex !== 0) {
                                    swiper.slideTo(0, 200);
                                }
                            }}
                        >
                            <Swiper
                                modules={[Pagination]}
                                spaceBetween={0}
                                slidesPerView={1}
                                allowTouchMove={false}
                                onSwiper={(swiper) => (swiperRef.current = swiper)}
                                onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
                                className="h-full"
                            >
                                {(hotel.images || ['https://via.placeholder.com/128x128']).map((src, i) => (
                                    <SwiperSlide key={i} className="h-full">
                                        <img src={src.trim()} alt={`${hotel.name} ${i + 1}`} className="w-full h-full object-cover" />
                                    </SwiperSlide>
                                ))}
                            </Swiper>
                        </div>

                        {/* Индикатор слайд */}
                        {(hotel.images?.length || 1) > 1 && (
                            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
                                {(hotel.images || []).map((_, i) => (
                                    <span
                                        key={i}
                                        className={`block w-[6px] h-[6px] rounded-full ${i === activeSlide ? 'bg-white' : 'bg-[#ADB7C0]'}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Правая часть - контент */}
                    <div className="flex flex-col p-2 px-3 w-full min-h-full">

                        <div>
                            <div className="flex">
                                <h3 className="text-[#212A33] text-[15px] font-bold leading-snug line-clamp-1 mb-1">
                                    {hotel.name}
                                </h3>
                                <div className="ml-[8px] text-[11px] font-bold flex justify-center items-center px-[6px] h-[18px] rounded-[28px] bg-[#212A33] text-white leading-none w-max">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="11" height="11" fill="currentColor">
                                        <path d="M9.15327 1.67326L10.3266 4.01993C10.4866 4.3466 10.9133 4.65993 11.2733 4.71993L13.3999 5.07326C14.7599 5.29993 15.0799 6.2866 14.0999 7.25993L12.4466 8.91326C12.1666 9.19326 12.0133 9.73326 12.0999 10.1199L12.5733 12.1666C12.9466 13.7866 12.0866 14.4133 10.6533 13.5666L8.65994 12.3866C8.29994 12.1733 7.70661 12.1733 7.33994 12.3866L5.34661 13.5666C3.91994 14.4133 3.05327 13.7799 3.42661 12.1666L3.89994 10.1199C3.98661 9.73326 3.83327 9.19326 3.55327 8.91326L1.89994 7.25993C0.926606 6.2866 1.23994 5.29993 2.59994 5.07326L4.72661 4.71993C5.07994 4.65993 5.50661 4.3466 5.66661 4.01993L6.83994 1.67326C7.47994 0.399928 8.51994 0.399928 9.15327 1.67326Z" />
                                    </svg>
                                    <span className="ml-[4px]">{hotel.badgeRating}</span>
                                </div>
                            </div>


                            <p className="text-[#8A94A6] text-[11px] font-bold mb-2 flex items-center gap-1">
                                <span className="line-clamp-1">{hotel.address}</span>
                            </p>



                            <div className="flex items-center gap-2 mb-1">
                                <div className="flex items-center gap-1 px-2 py-1 rounded-[8px] bg-gradient-to-br from-[#71D766] to-[#53B948]">
                                    <RatingIcon />
                                    <span className="text-[#F3F7FA] text-[11px] font-black">{hotel.rating}</span>
                                </div>
                                <p className="text-[#8A94A6] text-[10px] font-bold">{hotel.reviews} оценок</p>
                            </div>
                        </div>


                        <div className="mt-auto pt-2">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-[#8A94A6] text-[10px] font-bold">{hotel.nights}</div>
                                    <div className="text-[#212A33] font-black text-lg">{hotel.price}</div>
                                </div>
                                <button className="px-3 py-1.5 bg-gradient-to-r from-[#318EEB] to-[#00D5FF] text-white 
                                                 font-bold text-xs rounded-lg hover:opacity-90 transition-all duration-150 whitespace-nowrap">
                                    Выбрать
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelMap;