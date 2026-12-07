// components/HotelMap/EntitiesMap.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { YMaps, Map } from '@iminside/react-yandex-maps';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

const formatMapPrice = (value) => {
    if (value == null) return '';
    const raw = String(value).trim();
    const digits = Number(raw.replace(/[^\d]/g, ''));
    if (!Number.isFinite(digits) || digits <= 0) return raw;
    return `${new Intl.NumberFormat('ru-RU').format(digits)} ₽`;
};

const EntitiesMap = ({
  hotels,
  onHotelHover,
  hoveredHotelId,
  onHotelClick,
  isOpen,      
  onClose     
}) => {
    const [activeHotel, setActiveHotel] = useState(null);
    const [pinnedHotelId, setPinnedHotelId] = useState(null);
    const [ymapsInstance, setYmapsInstance] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);
    const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
    const [isPopupClosing, setIsPopupClosing] = useState(false);

    const clustererRef = useRef(null);
    const timeoutRef = useRef(null);
    const mapContainerRef = useRef(null);
    const pinnedHotelIdRef = useRef(null);
    const placemarkClickedRef = useRef(false);

    useEffect(() => {
        pinnedHotelIdRef.current = pinnedHotelId;
    }, [pinnedHotelId]);

    const defaultCenter = hotels[0]?.coordinates || [55.7887, 49.1221];
    const defaultZoom = 8;

    // ====================== ПОПАП ОТЕЛЯ ======================
    const getMarkerScreenPosition = useCallback((hotelId) => {
        if (!mapContainerRef.current) return null;
        const markerElement = mapContainerRef.current.querySelector(`.hotel-price-marker[data-hotel-id="${hotelId}"]`);
        if (!markerElement) return null;

        const markerRect = markerElement.getBoundingClientRect();
        const containerRect = mapContainerRef.current.getBoundingClientRect();

        return {
            x: markerRect.left - containerRect.left + markerRect.width / 2,
            y: markerRect.top - containerRect.top - 5
        };
    }, []);

    const openHotelCard = useCallback((hotel) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        const position = getMarkerScreenPosition(hotel.id);
        if (position) {
            setPopupPosition(position);
            setActiveHotel(hotel);
            setIsPopupClosing(false);
        }
    }, [getMarkerScreenPosition]);

    const closeHotelCard = useCallback((force = false) => {
        if (pinnedHotelId && !force) return;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setIsPopupClosing(true);
        timeoutRef.current = setTimeout(() => {
            setActiveHotel(null);
            setIsPopupClosing(false);
        }, 150);
    }, [pinnedHotelId]);

    // ====================== КАРТА И КЛАСТЕРЫ ======================
    useEffect(() => {
        if (!ymapsInstance || !mapInstance || !hotels.length || !isOpen) return;

        if (clustererRef.current) mapInstance.geoObjects.remove(clustererRef.current);

        const PriceLayout = ymapsInstance.templateLayoutFactory.createClass(
            `<div class="hotel-price-marker" data-hotel-id="{{ properties.hotelId }}">
                <div class="hotel-price-marker__content">{{ properties.price }}</div>
            </div>`
        );

        const ClusterLayout = ymapsInstance.templateLayoutFactory.createClass(
            `<div class="hotel-cluster"><div class="hotel-cluster__content"><span class="hotel-cluster__count">{{ properties.geoObjects.length }}</span></div></div>`
        );

        const clusterer = new ymapsInstance.Clusterer({
            clusterIconLayout: ClusterLayout,
            clusterIconShape: { type: 'Rectangle', coordinates: [[-30, -30], [30, 30]] },
            groupByCoordinates: false,
            clusterDisableClickZoom: false,
            minClusterSize: 2,
            gridSize: 80
        });

        const placemarks = hotels.map((hotel) => {
            const placemark = new ymapsInstance.Placemark(
                hotel.coordinates,
                {
                    price: formatMapPrice(hotel.price),
                    hotelId: hotel.id,
                    hotelData: hotel
                },
                {
                    iconLayout: PriceLayout,
                    iconShape: { type: 'Rectangle', coordinates: [[-60, -20], [60, 20]] }
                }
            );

            placemark.events
                .add('mouseenter', () => {
                    onHotelHover?.(hotel.id);
                    if (pinnedHotelId) return;
                    openHotelCard(hotel);
                })
                .add('mouseleave', () => {
                    onHotelHover?.(null);
                    if (pinnedHotelId) return;
                    closeHotelCard();
                })
                .add('click', (e) => {
                    e.preventDefault();
                    placemarkClickedRef.current = true;
                    if (timeoutRef.current) clearTimeout(timeoutRef.current);

                    if (pinnedHotelId === hotel.id) {
                        setPinnedHotelId(null);
                        closeHotelCard(true);
                        return;
                    }

                    setPinnedHotelId(hotel.id);
                    openHotelCard(hotel);
                    onHotelClick?.(hotel);
                });

            return placemark;
        });

        clusterer.add(placemarks);
        mapInstance.geoObjects.add(clusterer);
        clustererRef.current = clusterer;

        return () => {
            if (clustererRef.current && mapInstance) mapInstance.geoObjects.remove(clustererRef.current);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [ymapsInstance, mapInstance, hotels, isOpen, openHotelCard, closeHotelCard, onHotelHover, onHotelClick, pinnedHotelId]);

    /** Закреплённый попап: клик по карте / кластеру / пустому месту — закрыть; клик по балуну и попапу — не закрывать (балун обрабатывает сам). */
    useEffect(() => {
        const el = mapContainerRef.current;
        if (!el || !isOpen) return;

        const handleBackgroundClick = (e) => {
            if (placemarkClickedRef.current) {
                placemarkClickedRef.current = false;
                return;
            }
            if (!pinnedHotelIdRef.current) return;
            const t = e.target;
            if (typeof t?.closest === 'function') {
                if (t.closest('.hotel-popup')) return;
                if (t.closest('[data-map-ui-toolbar]')) return;
                if (t.closest('[data-map-loader]')) return;
            }

            setPinnedHotelId(null);
            closeHotelCard(true);
        };

        el.addEventListener('click', handleBackgroundClick);
        return () => el.removeEventListener('click', handleBackgroundClick);
    }, [isOpen, closeHotelCard]);

    useEffect(() => {
        if (!clustererRef.current) return;
        const updateMarkerStyles = () => {
            document.querySelectorAll('.hotel-price-marker').forEach((marker) => {
                const rawId = marker.dataset.hotelId;
                const hotelId = rawId === undefined || rawId === '' ? null : String(rawId);
                const hoveredList = hoveredHotelId == null ? null : String(hoveredHotelId);
                const pinned = pinnedHotelId == null ? null : String(pinnedHotelId);

                marker.classList.toggle('hotel-price-marker--hovered', hoveredList !== null && hotelId === hoveredList);
                marker.classList.toggle('hotel-price-marker--pinned', pinned !== null && hotelId === pinned);
            });
        };
        requestAnimationFrame(updateMarkerStyles);
    }, [hoveredHotelId, pinnedHotelId]);

    const handleApiLoad = (ymaps) => setYmapsInstance(ymaps);
    const handleMapLoad = (map) => setMapInstance(map);

    const handleZoomIn = () => mapInstance?.setZoom(mapInstance.getZoom() + 1, { duration: 200 });
    const handleZoomOut = () => mapInstance?.setZoom(mapInstance.getZoom() - 1, { duration: 200 });

    useEffect(() => {
        if (isOpen) return;
        setPinnedHotelId(null);
        setActiveHotel(null);
        setIsPopupClosing(false);
    }, [isOpen]);

    // Если модалка закрыта — ничего не рендерим
    if (!isOpen) return null;

    const overlay = (
        <div className="fixed inset-0 z-[2147483647] bg-black/70 flex flex-col">
            
            {/* карта */}
            <div
                ref={mapContainerRef}
                className="relative flex-1 w-full h-full overflow-hidden"
            >
                <style>{`
                    .hotel-price-marker { position: relative; cursor: pointer; transition: transform 0.15s ease, z-index 0s; z-index: 1; pointer-events: auto !important; }
                    .hotel-price-marker:hover, .hotel-price-marker--hovered, .hotel-price-marker--pinned { transform: scale(1.2); z-index: 1000 !important; }
                    .hotel-price-marker__content { width: max-content; background: #FFFFFF; border-radius: 8px 8px 8px 8px; box-shadow: 0px 4px 24px 0px rgba(0,0,0,0.25); padding: 6px 10px; color: #212A33; font-weight: 600; font-size: 12px; line-height: 120%; text-align: center; white-space: nowrap; transition: all 0.15s ease; pointer-events: none; }
                    .hotel-price-marker:hover .hotel-price-marker__content, .hotel-price-marker--hovered .hotel-price-marker__content, .hotel-price-marker--pinned .hotel-price-marker__content { background: #212A33; color: #FFFFFF; }

                    .hotel-cluster { cursor: pointer; transition: transform 0.2s ease; }
                    .hotel-cluster:hover { transform: scale(1.1); }
                    .hotel-cluster__content { width: 40px; height: 40px; background: #212A33; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: translate(-50%, -50%); transition: all 0.2s ease; }
                    .hotel-cluster:hover .hotel-cluster__content { width: 65px; height: 65px; box-shadow: 0px 6px 30px 0px rgba(0,0,0,0.35); }
                    .hotel-cluster__count { color: #FFFFFF; font-weight: 700; font-size: 14px; line-height: 1; }

                    @keyframes popupSlideIn { 0% { opacity: 0; transform: translate(-50%, -100%) translateY(-10px) scale(0.95); } 100% { opacity: 1; transform: translate(-50%, -100%) translateY(0) scale(1); } }
                    @keyframes popupSlideOut { 0% { opacity: 1; transform: translate(-50%, -100%) translateY(0) scale(1); } 100% { opacity: 0; transform: translate(-50%, -100%) translateY(-10px) scale(0.95); } }
                    .hotel-popup { animation: popupSlideIn 0.15s ease-out forwards; }
                    .hotel-popup--closing { animation: popupSlideOut 0.15s ease-in forwards; }

                    .ymaps-2-1-79-map-copyrights-promo, .ymaps-2-1-79-copyright { display: none !important; }
                `}</style>

                <YMaps query={{ lang: 'ru_RU', load: 'package.full' }}>
                    <Map
                        defaultState={{ center: defaultCenter, zoom: defaultZoom, controls: [] }}
                        width="100%"
                        height="100%"
                        onLoad={handleApiLoad}
                        instanceRef={handleMapLoad}
                        modules={['templateLayoutFactory', 'Clusterer', 'geoObject.addon.hint']}
                        options={{ suppressMapOpenBlock: true }}
                    />
                </YMaps>

                {/* Кнопки зума */}
                <div
                    data-map-ui-toolbar
                    className="absolute right-4 top-4 flex flex-col overflow-hidden rounded-xl shadow-lg"
                >
                    <button
                onClick={onClose}
                className=" w-11 h-11 mb-2 bg-white flex items-center justify-center 
                           hover:bg-[#F2F4F5] active:bg-[#E4E7EB] transition-colors duration-100 
                           rounded-xl shadow-lg z-50 text-2xl text-[#001A34]"
            >
                ✕
            </button>
                    <button onClick={handleZoomIn} className="w-11 h-11 bg-white flex items-center justify-center hover:bg-[#F2F4F5] active:bg-[#E4E7EB] transition-colors duration-100 border-b border-[#E4E7EB]">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 4V16M4 10H16" stroke="#001A34" strokeWidth="2" strokeLinecap="round" /></svg>
                    </button>
                    <button onClick={handleZoomOut} className="w-11 h-11 bg-white flex items-center justify-center hover:bg-[#F2F4F5] active:bg-[#E4E7EB] transition-colors duration-100">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 10H16" stroke="#001A34" strokeWidth="2" strokeLinecap="round" /></svg>
                    </button>
                </div>

                {activeHotel && (
                    <HotelMapPopup
                        hotel={activeHotel}
                        position={popupPosition}
                        isClosing={isPopupClosing}
                        isPinned={!!pinnedHotelId}
                    />
                )}

                {/* Лоадер */}
                {!ymapsInstance && (
                    <div
                        data-map-loader
                        className="absolute inset-0 bg-[#F3F7FA] flex items-center justify-center"
                    >
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-10 h-10 border-[3px] border-[#00D5FF] border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm font-medium text-[#8A94A6]">Загрузка карты...</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    if (typeof document !== 'undefined' && document.body) {
        return createPortal(overlay, document.body);
    }
    return overlay;
};


export default EntitiesMap;

// popup компонент янднекс карт
const RatingIcon = () => (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
        <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
    </svg>
);

const HotelMapPopup = ({ hotel, position, isClosing, isPinned }) => {
    const [activeSlide, setActiveSlide] = useState(0);
    const swiperRef = useRef(null);
    return (
        <div
            className={`absolute z-50 hotel-popup ${isClosing ? 'hotel-popup--closing' : ''}`}
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                transform: 'translate(-50%, -100%)',
                pointerEvents: isPinned ? 'auto' : 'none'
            }}
        >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-[380px] border border-[#E8EDF2] relative">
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
                                    <div className="text-[#212A33] font-black text-lg font-medium">{formatMapPrice(hotel.price)}</div>
                                </div>
                                <Link to={`/tours/${hotel.id}`} className="px-3 py-1.5 bg-gradient-to-r from-[#318EEB] to-[#00D5FF] text-white 
                                                 font-bold text-xs rounded-lg hover:opacity-90 transition-all duration-150 whitespace-nowrap">
                                    Выбрать
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

