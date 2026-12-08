"use client";

import React, { useState } from 'react';

import SaveSearchButton from '@/shared/ui/action-buttons/SaveSearchButton';
import PriceCalendarButton from '@/shared/ui/action-buttons/PriceCalendarButton';
import AviaFilterButton from '@/shared/ui/avia-filter-button/AviaFilterButton';
import AllFiltersToggle from '@/shared/ui/action-buttons/AllFiltersToggle.jsx';
import ComplexRouteButton from '@/shared/ui/action-buttons/ComplexRouteButton';

import FlightResults from './ui/FlightResults/FlightResults.jsx';

const AviaSearch = () => {
    const [activeFilters, setActiveFilters] = useState([]);

    const filterOptions = [
        { id: 'no_baggage', label: 'Без багажа', price: '12 648 ₽' },
        { id: 'with_baggage', label: 'С багажом', price: '16 235 ₽' },
        { id: 'direct', label: 'Прямые', price: '14 205 ₽' },
        { id: 'morning', label: 'Утренний рейс', price: '15 572 ₽' },
    ];

    const handleFilterToggle = (filterId) => {
        setActiveFilters(prev =>
            prev.includes(filterId)
                ? prev.filter(id => id !== filterId)
                : [...prev, filterId]
        );
    };

    return (
        <main id="page" className="page">
            <div className="container mx-auto px-4 py-8 overflow-hidden">
                <div className="avia-search-header flex flex-col md:flex-row md:items-center gap-10 mb-10">
                    <div className="avia-search-filters-wrapper flex items-center gap-1 w-max">
                        <div className="avia-search-filters flex items-center gap-1 p-[6px] border border-[#222D75] rounded-[28px] w-max">
                            {/* Откуда */}
                            <div className="flight-input-wrapper">
                                <div className="relative w-[216px] h-[78px]">
                                    <input
                                        type="text"
                                        readOnly
                                        value="Казань"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />
                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Откуда
                                    </label>
                                    <span className="absolute right-5 top-4 text-[14px] font-medium text-[#ADB7C0] uppercase">
                                        KZN
                                    </span>
                                </div>
                            </div>

                            {/* Куда */}
                            <div className="flight-input-wrapper">
                                <div className="relative w-[216px] h-[78px]">
                                    <input
                                        type="text"
                                        readOnly
                                        value="Санкт-Петербург"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />
                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Куда
                                    </label>
                                    <span className="absolute right-5 top-4 text-[14px] font-medium text-[#ADB7C0] uppercase">
                                        LED
                                    </span>
                                </div>
                            </div>

                            {/* Дата */}
                            <div className="date-input-wrapper">
                                <div className="relative w-[216px] h-[78px]">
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

                            {/* Пассажиры */}
                            <div className="passengers-input-wrapper">
                                <div className="relative w-[216px] h-[78px]">
                                    <input
                                        type="text"
                                        readOnly
                                        value="1 пас, Эконом"
                                        className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-medium appearance-none outline-none transition-colors duration-200 hover:bg-[#E8EDF2] focus:bg-white focus:ring-2 focus:ring-[#212A33]"
                                    />
                                    <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                        Пассажиры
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
                                className="find-button w-[114px] h-[78px] flex justify-center items-center rounded-[22px] bg-[linear-gradient(-10.83deg,#222D75,#222D75)] text-white text-[18px] font-medium leading-[120%] opacity-100 hover:opacity-90 active:opacity-85 transition-opacity duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-white/30"
                            >
                                Найти
                            </button>
                        </div>
                    </div>

                    <div className="avia-action-buttons flex flex-col items-start gap-4">
                        <ComplexRouteButton onClick={() => console.log('Сложный маршрут')} />
                        <SaveSearchButton onClick={() => console.log('Сохранить поиск')} />
                        <PriceCalendarButton onClick={() => console.log('Календарь цен')} />
                    </div>
                </div>

                {/* блок с фильтрами цены */}
                <div className="avia-filters flex flex-wrap gap-[10px] mb-12">
                    {filterOptions.map((option) => (
                        <AviaFilterButton
                            key={option.id}
                            id={option.id}
                            label={option.label}
                            price={option.price}
                            isActive={activeFilters.includes(option.id)}
                            onToggle={handleFilterToggle}
                        />
                    ))}

                    <AllFiltersToggle />
                </div>


                <FlightResults />





            </div>
        </main>

    );
};


export default AviaSearch;