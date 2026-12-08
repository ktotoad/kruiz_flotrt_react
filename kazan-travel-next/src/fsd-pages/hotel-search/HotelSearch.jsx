"use client";

import React, { useState } from 'react';
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import FilterSelect from "@/shared/ui/filter-select";

import SortDropdown from "@//shared/ui/filter-select/ui/sort-dropdown/SortDropdown";
import StarsDropdown from "@//shared/ui/filter-select/ui/stars-dropdown/StarsDropdown";
import PriceDropdown from "@//shared/ui/filter-select/ui/price-dropdown/PriceDropdown";

import AllFiltersToggle from '@/shared/ui/action-buttons/AllFiltersToggle.jsx';
import SaveSearchButton from '@/shared/ui/action-buttons/SaveSearchButton';
import PriceCalendarButton from '@/shared/ui/action-buttons/PriceCalendarButton';
import ComplexRouteButton from '@/shared/ui/action-buttons/ComplexRouteButton';

import HotelCard from './ui/HotelCard/HotelCard.jsx';
import HotelMap from './ui/HotelMap/HotelMap.jsx';




const mockHotels = [
  {
    id: 1,
    name: "Valo Network",
    address: "ул. Салова, 61к5 · 6,7 км от центра",
    rating: 8,
    badgeRating: 3,
    reviews: 532,
    price: "12 600 ₽",
    nights: "за 4 ночи",
    coordinates: [55.7912, 49.1156], // Казань
    images: [
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 2,
    name: "Апарт-отель ARTSTUDIO",
    address: "пр. Ленина, 15 · 1.2 км от центра",
    rating: 9,
    badgeRating: 4,
    reviews: 1240,
    price: "18 900 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7875, 49.1192], // Казань, ул. Баумана
    images: [
      "https://ir.ozone.ru/s3/hotels-widget-api/operators_dir/c2400/ozonhotels_5980967863000_ymxhm8jhprwivqjwnob_umwsuuyhmbod.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "satisfied",
  },
  {
    id: 3,
    name: "City Comfort Inn",
    address: "ул. Гоголя, 22 · 3.1 км от центра",
    rating: 7,
    badgeRating: 3,
    reviews: 892,
    price: "9 400 ₽",
    nights: "за 2 ночи",
    coordinates: [55.7750, 49.1350], // Казань, район Ривьеры
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/398455/888361.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 4,
    name: "Park View Resort",
    address: "наб. Реки, 8 · 5.0 км от центра",
    rating: 8.5,
    badgeRating: 5,
    reviews: 2105,
    price: "22 300 ₽",
    nights: "за 5 ночей",
    coordinates: [55.7900, 49.1150], // Казань, Столыпинский сад
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 5,
    name: "Sunset Hotel",
    address: "ул. Пушкина, 10 · 2.3 км от центра",
    rating: 8.2,
    badgeRating: 4,
    reviews: 764,
    price: "15 200 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7850, 49.1250], // Казань, центр
    images: [
      "https://www.arbat-house.com/upload/iblock/041/0t7dywblai1vfp1x7t7tdf2bm0sq1gix.webp",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "satisfied",
  },
  {
    id: 6,
    name: "River Palace",
    address: "наб. Фонтанки, 25 · 1.1 км от центра",
    rating: 9.1,
    badgeRating: 5,
    reviews: 1892,
    price: "28 500 ₽",
    nights: "за 4 ночи",
    coordinates: [55.7890, 49.1200], // Казань, набережная
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/662128/4767812.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 7,
    name: "Grand Hotel Europa",
    address: "ул. Баумана, 45 · 0.5 км от центра",
    rating: 9.5,
    badgeRating: 5,
    reviews: 3200,
    price: "45 000 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7887, 49.1221], // Казань, центр
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
    tag: "recommended",
  },
  {
    id: 8,
    name: "Boutique Hotel",
    address: "ул. Профсоюзная, 12 · 0.8 км от центра",
    rating: 8.8,
    badgeRating: 4,
    reviews: 567,
    price: "19 500 ₽",
    nights: "за 2 ночи",
    coordinates: [55.7860, 49.1180], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/398455/888361.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 9,
    name: "Comfort Stay",
    address: "ул. Декабристов, 87 · 2.1 км от центра",
    rating: 7.5,
    badgeRating: 3,
    reviews: 445,
    price: "8 900 ₽",
    nights: "за 2 ночи",
    coordinates: [55.7800, 49.1300], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
  {
    id: 10,
    name: "Nevsky View",
    address: "ул. Московская, 100 · 1.5 км от центра",
    rating: 8.3,
    badgeRating: 4,
    reviews: 890,
    price: "16 700 ₽",
    nights: "за 3 ночи",
    coordinates: [55.7840, 49.1230], // Казань
    images: [
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/662128/4767812.jpg",
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
    ],
  },
];



const HotelSearch = () => {
    const [hoveredHotelId, setHoveredHotelId] = useState(null);
    const [setSelectedHotelId] = useState(null);
    const { filters } = useToursFilterStore();

    const selectedStarsText = filters.hotelClass ? `${filters.hotelClass}*` : 'Звезды';



    let priceText = 'Цена';
    if (filters.budget?.min != null || filters.budget?.max != null) {
        const min = filters.budget.min ?? '0';
        const max = filters.budget.max ?? '∞';
        priceText = `${min} – ${max}`;
    }

    const handleHotelHover = (hotelId) => {
        setHoveredHotelId(hotelId);
    };

    const handleHotelClick = (hotel) => {
        setSelectedHotelId(hotel.id);

    };
    return (
        <main id="page" className="page">
            <div className="container mx-auto px-4 py-8">
                <div className="hotel-search-header flex flex-col md:flex-row md:items-center gap-10 mb-10">
                    <div className="hotel-search-filters-wrapper flex items-center gap-1  w-max">
                        <div className="hotel-search-filters flex items-center gap-1 p-[6px] border border-[#222D75] rounded-[28px] w-max">

                            {/* Город */}
                            <div className="date-input-wrapper">
                                <div className="relative w-[290px] h-[78px]">
                                    <input
                                        type="text"
                                        readOnly
                                        value="Санкт-Петербург"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />
                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Город
                                    </label>
                                </div>
                            </div>

                            {/* Дата */}
                            <div className="date-input-wrapper">
                                <div className="relative w-[290px] h-[78px]">
                                    <input
                                        type="text"
                                        readOnly
                                        value="26 сен, пт – 1 окт"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />
                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Когда
                                    </label>
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg
                                            viewBox="0 0 22 22"
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="22"
                                            height="22"
                                            fill="none"
                                        >
                                            <path
                                                d="M0 0L3 0"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                                transform="matrix(0,1,-1,0,7.33301,1.83331)"
                                            />
                                            <path
                                                d="M0 0L3 0"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                                transform="matrix(0,1,-1,0,14.667,1.83331)"
                                            />
                                            <path
                                                d="M3.20801 8.33252L20.208 8.33252"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M20.75 16.7083C20.75 19.7083 19.25 21.7083 15.75 21.7083L7.75 21.7083C4.25 21.7083 2.75 19.7083 2.75 16.7083L2.75 8.20831C2.75 5.20831 4.25 3.20831 7.75 3.20831L15.75 3.20831C19.25 3.20831 20.75 5.20831 20.75 8.20831L20.75 16.7083Z"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M14.4291 12.6L14.4381 12.6"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                            <path
                                                d="M14.4291 15.35L14.4381 15.35"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                            <path
                                                d="M11.0385 12.6L11.0475 12.6"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                            <path
                                                d="M11.0385 15.35L11.0475 15.35"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                            <path
                                                d="M7.64491 12.6L7.65391 12.6"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                            <path
                                                d="M7.64491 15.35L7.65391 15.35"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.5"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            {/* Гости */}
                            <div className="guests-input-wrapper">
                                <div className="relative w-[290px] h-[78px]">

                                    <input
                                        type="text"
                                        readOnly
                                        value="2 взрослых, 1 ребёнок"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />


                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Сколько гостей
                                    </label>


                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg
                                            viewBox="0 0 22 22"
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="22"
                                            height="22"
                                            fill="none"
                                        >
                                            <path
                                                d="M8.09385 9.96415C5.91219 9.89081 4.17969 8.10331 4.17969 5.90331C4.17969 3.65748 5.99469 1.83331 8.24969 1.83331C10.4955 1.83331 12.3197 3.65748 12.3197 5.90331C12.3105 8.10331 10.578 9.89081 8.39635 9.96415C8.30469 9.95498 8.19469 9.95498 8.09385 9.96415Z"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M15.043 3.66669C16.8213 3.66669 18.2513 5.10585 18.2513 6.87502C18.2513 8.60752 16.8763 10.0192 15.1622 10.0834C15.0888 10.0742 15.0063 10.0742 14.9238 10.0834"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M3.81316 18.7275C6.334 20.4142 10.4682 20.4142 12.989 18.7275C15.2073 17.2425 15.2073 14.8225 12.989 13.3467C10.4773 11.6692 6.34316 11.6692 3.81316 13.3467C1.59483 14.8317 1.59483 17.2517 3.81316 18.7275Z"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M16.8115 18.3333C17.4715 18.1958 18.0949 17.93 18.6082 17.5358C20.0382 16.4633 20.0382 14.6941 18.6082 13.6216C18.104 13.2366 17.4899 12.98 16.839 12.8333"
                                                fill="none"
                                                stroke="#ADB7C0"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            <button
                                className={`find-button w-[114px] h-[78px] flex justify-center items-center rounded-[22px] bg-[linear-gradient(-10.83deg,#222D75,#222D75)] text-white text-[18px] font-medium leading-[120%] opacity-100 hover:opacity-90 active:opacity-85 transition-opacity duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-white/30`}>
                                Найти
                            </button>
                        </div>
                    </div>
                    <div className="hotel-action-buttons flex flex-col gap-4">
                        <ComplexRouteButton onClick={() => console.log('Сложный маршрут')} />
                        <SaveSearchButton onClick={() => console.log('Сохранить поиск')} />
                        <PriceCalendarButton onClick={() => console.log('Календарь цен')} />
                    </div>

                </div>



                {/* Основная сетка*/}
                <div className="hotel-search-layout grid grid-cols-[705px_1fr] gap-[40px]">
                    <div className="hotel-list-container">


                        <div className="hotel-filter-row flex items-center gap-2 mb-7">
                            <FilterSelect
                                label="По популярности"
                                selectedText={filters.sort?.text}
                                dropdownClassName={"sort__dropdown"}
                                className={
                                    "filter__item filter__item--select results-toolbar__sort-btn"
                                }
                            >
                                <SortDropdown />
                            </FilterSelect>

                            <FilterSelect label="Цена"
                                selectedText={priceText}
                                dropdownClassName="price-dropdown-wide">
                                <PriceDropdown />
                            </FilterSelect>

                            <FilterSelect label="Звезды" selectedText={selectedStarsText}>
                                <StarsDropdown />
                            </FilterSelect>

                            <AllFiltersToggle />
                        </div>

                        {/* Блок с количеством отелей */}
                        <div className="mb-6">
                            <span className="text-[#8A94A6] text-sm font-medium">
                                Нашли {mockHotels.length.toLocaleString('ru-RU')} отелей
                            </span>
                        </div>





                        {/* левая колонка карточки */}
                        <div className="hotel-cards-grid grid grid-cols-2 gap-[25px]">
                            {mockHotels.map((hotel) => (
                                <div
                                    key={hotel.id}
                                    onMouseEnter={() => handleHotelHover(hotel.id)}
                                    onMouseLeave={() => handleHotelHover(null)}
                                    className={`transition-all duration-200 ${hoveredHotelId === hotel.id ? 'ring-2 ring-[#222D75] rounded-[28px]' : ''
                                        }`}
                                >
                                    <HotelCard hotel={hotel} />
                                </div>
                            ))}


                        </div>
                        <button className="load-more-button mt-[25px] w-full h-[78px] flex justify-center items-center rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[18px] font-medium hover:bg-[#E8EDF2] transition-colors duration-200">
                            Показать ещё
                        </button>
                    </div>

                    {/* Правая колонка - карта */}
                    <div className="map-container sticky top-4 h-[calc(100vh-120px)] rounded-2xl overflow-hidden border border-[#E8EDF2]">
                        <HotelMap
                            hotels={mockHotels}
                            hoveredHotelId={hoveredHotelId}
                            onHotelHover={handleHotelHover}
                            onHotelClick={handleHotelClick}
                        />
                    </div>

                </div>
            </div>
        </main>

    );
};

export default HotelSearch;