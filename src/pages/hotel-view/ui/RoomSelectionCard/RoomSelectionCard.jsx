import React, { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const RoomSelectionCard = () => {
    const roomImages = [
        "https://i.broni.travel/img/5610/374429.jpeg",
        "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
        "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5749982.jpg",
    ];

    const [activeSlide, setActiveSlide] = useState(0);
    const swiperRef = useRef(null);
    const [showAllFeatures, setShowAllFeatures] = useState(false);

    const allFeatures = [
        "Для некурящих",
        "Телевизор",
        "Фен",
        "Шкаф",
        "Туалетные принадлежности",
        "Сейф",
        "Душ",
        "Постельное бельё",
        "Халат",
        "Холодильник",
        "Затемнённые шторы",
        "Кондиционер",
        "Чайник",
        "Бесплатный Wi-Fi",
        "Звукоизоляция",
    ];

    const visibleFeatures = showAllFeatures
        ? allFeatures
        : allFeatures.slice(0, 11);

    return (
        <div className="room-selection-section bg-[#F3F7FA] rounded-[40px] p-[30px_30px] mb-7 mt-8">
            <h2 className="room-selection-title text-[26px] font-medium leading-[120%] text-[#212A33] mb-8 ml-5">
                Выбор номера
            </h2>

            <div className="room-selection-card">
                <div className="room-filters flex items-center gap-1 mb-10 max-[1200px]:flex-col max-[1200px]:items-stretch max-[1200px]:gap-4">
                    <div className="date-input-wrapper max-w-[290px] w-full max-[1200px]:max-w-none">
                        <div className="relative h-[78px]">
                            <input
                                type="text"
                                readOnly
                                value="26 сен, пт – 1 окт"
                                className={`date-input w-full h-full p-[40px_20px_20px] rounded-[22px] bg-white text-[#212A33] text-[16px] font-medium appearance-none outline-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF]`}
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
                    <div className="guests-input-wrapper max-w-[290px] w-full max-[1200px]:max-w-none">
                        <div className="relative h-[78px]">
                            {/* Поле ввода */}
                            <input
                                type="text"
                                readOnly
                                value="2 взрослых, 1 ребёнок"
                                className={`guests-input w-full h-full p-[40px_20px_20px] rounded-[22px] bg-white text-[#212A33] text-[16px] font-medium appearance-none outline-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF]`}
                            />

                            {/* Label */}
                            <label className="absolute left-5 top-4 text-[14px] font-medium text-[#ADB7C0] pointer-events-none">
                                Сколько гостей
                            </label>

                            {/* Иконка пользователей */}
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
                        className={`find-button w-[114px] h-[78px] flex items-center justify-center rounded-[22px] bg-white text-[#ADB7C0] text-[18px] font-medium leading-[120%] transition-colors duration-200 hover:text-[#212A33] focus:outline-none max-[1200px]:w-full`}
                    >
                        Найти
                    </button>
                </div>

                {/* Карточки номеров */}
                <div className="room-cards space-y-6">
                    {/* Карточка */}
                    <div className="room-card bg-white rounded-[22px] p-[10px_10px_20px_20px]">
                        <div className="grid grid-cols-1 xl:grid-cols-[1fr_290px] gap-6 mb-4">
                            <div className="room-card-info">
                                <h3 className="room-card-title text-[26px] font-extrabold leading-[120%] text-[#212A33] mb-4 mt-2">
                                    Стандарт Двухместный
                                </h3>
                                <ul className="room-card-features space-y-3">
                                    <li className="flex items-start gap-2 text-[#212A33] text-[14px] font-medium leading-[120%]">
                                        <svg
                                            viewBox="0 0 16 16"
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            fill="none"
                                        >
                                            <path
                                                d="M14 4.91742C14 4.8287 13.9764 4.74158 13.9316 4.665C13.8868 4.58841 13.8225 4.52513 13.7451 4.48163L8.24513 1.38788C8.17029 1.34578 8.08587 1.32367 8 1.32367C7.91413 1.32367 7.82971 1.34578 7.75487 1.38788L2.25487 4.48163C2.17754 4.52513 2.11318 4.58841 2.0684 4.665C2.02361 4.74158 2 4.8287 2 4.91742L2 11.0826C2 11.1713 2.02361 11.2584 2.0684 11.335C2.11318 11.4116 2.17754 11.4749 2.25487 11.5184L7.75487 14.6121C7.82971 14.6542 7.91413 14.6763 8 14.6763C8.08587 14.6763 8.17029 14.6542 8.24513 14.6121L13.7451 11.5184C13.8225 11.4749 13.8868 11.4116 13.9316 11.335C13.9764 11.2584 14 11.1713 14 11.0826L14 4.91742Z"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M13.9311 4.66414L8.0594 8.00001L2.06934 4.66357"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M8.05965 8L8.00098 14.6763"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                        </svg>
                                        <span>Площадь номера 16 м²</span>
                                    </li>
                                    <li className="flex items-start gap-2 text-[#212A33] text-[14px] font-medium leading-[120%]">
                                        <svg
                                            viewBox="0 0 16 16"
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            fill="none"
                                        >
                                            <path
                                                d="M6.5 10.5L6.5 5L13 5C13.5304 5 14.0391 5.21071 14.4142 5.58579C14.7893 5.96086 15 6.46957 15 7L15 10.5"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M10 0L0 0"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                                transform="matrix(0,1,-1,0,1,3)"
                                            />
                                            <path
                                                d="M1 10.5L15 10.5L15 13"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                            <path
                                                d="M6.5 5L1 5"
                                                stroke="#212A33"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1"
                                            />
                                        </svg>
                                        <span>
                                            1 двуспальная кровать или 2 односпальные кровати
                                        </span>
                                    </li>
                                </ul>

                                <div className="pt-[23px] room-card-features">
                                    <div className="flex flex-wrap items-center gap-2 overflow-hidden transition-all duration-300 ease-in-out">
                                        {/* Теги */}
                                        {visibleFeatures.map((feature, index) => (
                                            <span
                                                key={index}
                                                className="px-[9px] py-[3px] bg-[#F3F7FA] text-[#ADB7C0] text-[11px] font-medium rounded-[6px] whitespace-nowrap"
                                            >
                                                {feature}
                                            </span>
                                        ))}

                                        {/* Кнопка "Все" — внутри flex-контейнера */}
                                        {!showAllFeatures && allFeatures.length > 11 && (
                                            <button
                                                onClick={() => setShowAllFeatures(true)}
                                                className="text-[#212A33] border border-[#E8EDF2] rounded-[6px] bg-white px-[9px] py-[3px] text-[10px] font-medium transition-colors duration-200 hover:bg-[#F3F7FA] hover:border-[#D0D7DE] whitespace-nowrap"
                                            >
                                                Все
                                            </button>
                                        )}
                                    </div>
                                </div>

                            </div>
                            {/* Галерея номера */}
                            <div className="room-card-gallery relative bg-[#F3F7FA] rounded-xl h-[160px]">
                                <div
                                    className="w-full h-full"
                                    onMouseMove={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const total = roomImages.length;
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
                                        modules={[Pagination,]}
                                        spaceBetween={0}
                                        slidesPerView={1}
                                        allowTouchMove={false}
                                        onSwiper={(swiper) => (swiperRef.current = swiper)}
                                        onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
                                        className="h-full"
                                    >
                                        {roomImages.map((src, i) => (
                                            <SwiperSlide key={i} className="h-full">
                                                <img
                                                    src={src}
                                                    alt={`Номер ${i + 1}`}
                                                    className="w-full h-full object-cover rounded-xl"
                                                />
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                </div>

                                {/* Точки пагинации */}
                                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-black/40 px-[5px] py-[5px] rounded-[12px] flex items-center gap-[5px]">
                                    {roomImages.map((_, i) => (
                                        <span
                                            key={i}
                                            className={`block w-[6px] h-[6px] rounded-full ${i === activeSlide ? 'bg-white' : 'bg-[#ADB7C0]'
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="room-card-item border border-[#E8EDF2] rounded-[30px] bg-white p-5 mb-5">
                            <div className="flex items-center justify-between gap-1 max-[650px]:flex-col max-[650px]:items-stretch max-[650px]:gap-[15px]">
                                {/* Левая часть*/}
                                <div className="flex items-center gap-5 max-[1200px]:gap-3">
                                    <div className="room-card-number flex items-center justify-center w-[26px] h-[80px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-bold leading-[100%]">
                                        1
                                    </div>
                                    
                                    <div className="room-card-conditions flex flex-col gap-2">
                                        <div className="flex items-center gap-2">
                                            <svg
                                                viewBox="0 0 16 16"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M0 0L2.5 0"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                    transform="matrix(0,1,-1,0,5.25,2)"
                                                />
                                                <path
                                                    d="M0 0L6.75 0"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                    transform="matrix(0,1,-1,0,5.25,7.25)"
                                                />
                                                <path
                                                    d="M7 2L7.5 5C7.5 5.59674 7.26295 6.16903 6.84099 6.59099C6.41903 7.01295 5.84674 7.25 5.25 7.25C4.65326 7.25 4.08097 7.01295 3.65901 6.59099C3.23705 6.16903 3 5.59674 3 5L3.5 2"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M12.75 10L9.25 10C9.25 10 10 3 12.75 2L12.75 14"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Питание не включено
                                            </span>
                                        </div>


                                        <div className="flex items-center gap-2">
                                            <svg
                                                viewBox="0 0 16 16"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M14.6663 8.00004C14.6663 4.32004 11.6797 1.33337 7.99967 1.33337C4.31967 1.33337 1.33301 4.32004 1.33301 8.00004C1.33301 11.68 4.31967 14.6667 7.99967 14.6667C11.6797 14.6667 14.6663 11.68 14.6663 8.00004Z"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M12.5999 3.33337L3.2666 12.6667"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Оплата не возвращается
                                            </span>
                                        </div>


                                        <div className="flex items-center gap-2">
                                            <svg
                                                viewBox="0 0 16 16"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M11.627 10.1201C11.687 10.8401 12.347 11.3667 13.067 11.3667L14.3337 11.3667L14.3337 12.1601C14.3337 13.5401 13.207 14.6667 11.827 14.6667L4.17366 14.6667C2.79366 14.6667 1.66699 13.5401 1.66699 12.1601L1.66699 7.67342C1.66699 6.29342 2.79366 5.16675 4.17366 5.16675L11.827 5.16675C13.207 5.16675 14.3337 6.29342 14.3337 7.67342L14.3337 8.63342L12.987 8.63342C12.6137 8.63342 12.2737 8.78007 12.027 9.03341C11.747 9.30674 11.587 9.70008 11.627 10.1201Z"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M1.66699 8.27337L1.66699 5.22674C1.66699 4.4334 2.15366 3.72671 2.89366 3.44671L8.18699 1.44671C9.01366 1.13337 9.90033 1.74673 9.90033 2.63339L9.90033 5.16672"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M15.0395 10.6869C15.0395 11.0536 14.7462 11.3535 14.3729 11.3669L13.0662 11.3669C12.3462 11.3669 11.6862 10.8402 11.6262 10.1202C11.5862 9.7002 11.7462 9.30686 12.0262 9.03353C12.2729 8.7802 12.6129 8.63354 12.9862 8.63354L14.3729 8.63354C14.7462 8.64688 15.0395 8.94685 15.0395 9.31352L15.0395 10.6869Z"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M4.66699 8L9.33366 8"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Предоплата
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Правая часть*/}
                                <div className="room-card-actions flex items-center gap-5 max-[1200px]:flex-col max-[1200px]:items-stretch max-[650px]:items-start max-[650px]:gap-[15px]">
                                    <div className="hotel-price-block text-right">
                                        <div className="hotel-price text-[26px] font-extrabold leading-[120%] text-[#212A33]">
                                            от 22 710 ₽
                                        </div>
                                        <div className="hotel-price-desc text-[14px] font-medium leading-[120%] text-[#212A33] mt-1">
                                            за 4 ночи
                                        </div>
                                    </div>
                                    <button
                                        className={`btn-book btn-primary`}>
                                        Забронировать
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="room-card-item border border-[#E8EDF2] rounded-[30px] bg-white p-5 mb-5">
                            <div className="flex items-center justify-between gap-1 max-[650px]:flex-col max-[650px]:items-stretch max-[650px]:gap-[15px]">
                                {/* Левая часть*/}
                                <div className="flex items-center gap-5 max-[1200px]:gap-3">
                                    <div className="room-card-number flex items-center justify-center w-[26px] h-[80px] rounded-[22px] bg-[#F3F7FA] text-[#212A33] text-[16px] font-bold leading-[100%]">
                                        2
                                    </div>


                                    <div className="room-card-conditions flex flex-col gap-2">
                                        <div className="flex items-center gap-2">
                                            <svg
                                                viewBox="0 0 16 16"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M0 0L2.5 0"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                    transform="matrix(0,1,-1,0,5.25,2)"
                                                />
                                                <path
                                                    d="M0 0L6.75 0"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                    transform="matrix(0,1,-1,0,5.25,7.25)"
                                                />
                                                <path
                                                    d="M7 2L7.5 5C7.5 5.59674 7.26295 6.16903 6.84099 6.59099C6.41903 7.01295 5.84674 7.25 5.25 7.25C4.65326 7.25 4.08097 7.01295 3.65901 6.59099C3.23705 6.16903 3 5.59674 3 5L3.5 2"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M12.75 10L9.25 10C9.25 10 10 3 12.75 2L12.75 14"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Питание не включено
                                            </span>
                                        </div>


                                        <div className="flex items-center gap-2">
                                            <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="16.000000" height="16.000000" fill="none" customFrame="#000000">
                                                <defs>
                                                    <linearGradient id="linear_0" x1="1.33300781" x2="14.328496" y1="1.57146835" y2="5.77589083" gradientUnits="userSpaceOnUse">
                                                        <stop stop-color="rgb(113,215,102)" offset="0" stop-opacity="1" />
                                                        <stop stop-color="rgb(83.3971,185.039,72.1035)" offset="1" stop-opacity="1" />
                                                    </linearGradient>
                                                    <linearGradient id="linear_2" x1="1.33300781" x2="14.328496" y1="1.57146835" y2="5.77589083" gradientUnits="userSpaceOnUse">
                                                        <stop stop-color="rgb(113,215,102)" offset="0" stop-opacity="1" />
                                                        <stop stop-color="rgb(83.3971,185.039,72.1035)" offset="1" stop-opacity="1" />
                                                    </linearGradient>
                                                </defs>
                                                <rect id="vuesax/linear/tick-circle" width="16.000000" height="16.000000" x="0.000000" y="0.000000" fill="rgb(255,255,255)" fill-opacity="0" />
                                                <g id="vuesax/linear/tick-circle">
                                                    <g id="tick-circle">
                                                        <path id="Vector" d="M7.99967 14.6667C11.6663 14.6667 14.6663 11.6667 14.6663 8.00004C14.6663 4.33337 11.6663 1.33337 7.99967 1.33337C4.33301 1.33337 1.33301 4.33337 1.33301 8.00004C1.33301 11.6667 4.33301 14.6667 7.99967 14.6667Z" fill="url(#linear_0)" fill-rule="nonzero" />
                                                        <path id="Vector" d="M14.6663 8.00004C14.6663 4.33337 11.6663 1.33337 7.99967 1.33337C4.33301 1.33337 1.33301 4.33337 1.33301 8.00004C1.33301 11.6667 4.33301 14.6667 7.99967 14.6667C11.6663 14.6667 14.6663 11.6667 14.6663 8.00004Z" fill-rule="nonzero" stroke="url(#linear_2)" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.500000" />
                                                        <path id="Vector" d="M5.16699 8.00007L7.05366 9.88674L10.8337 6.1134" fill-rule="nonzero" stroke="rgb(255,255,255)" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.500000" />
                                                        <path id="Vector" opacity="0" />
                                                    </g>
                                                </g>
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Бесплатная отмена до 14 октября
                                            </span>
                                        </div>


                                        <div className="flex items-center gap-2">
                                            <svg
                                                viewBox="0 0 16 16"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M11.627 10.1201C11.687 10.8401 12.347 11.3667 13.067 11.3667L14.3337 11.3667L14.3337 12.1601C14.3337 13.5401 13.207 14.6667 11.827 14.6667L4.17366 14.6667C2.79366 14.6667 1.66699 13.5401 1.66699 12.1601L1.66699 7.67342C1.66699 6.29342 2.79366 5.16675 4.17366 5.16675L11.827 5.16675C13.207 5.16675 14.3337 6.29342 14.3337 7.67342L14.3337 8.63342L12.987 8.63342C12.6137 8.63342 12.2737 8.78007 12.027 9.03341C11.747 9.30674 11.587 9.70008 11.627 10.1201Z"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M1.66699 8.27337L1.66699 5.22674C1.66699 4.4334 2.15366 3.72671 2.89366 3.44671L8.18699 1.44671C9.01366 1.13337 9.90033 1.74673 9.90033 2.63339L9.90033 5.16672"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M15.0395 10.6869C15.0395 11.0536 14.7462 11.3535 14.3729 11.3669L13.0662 11.3669C12.3462 11.3669 11.6862 10.8402 11.6262 10.1202C11.5862 9.7002 11.7462 9.30686 12.0262 9.03353C12.2729 8.7802 12.6129 8.63354 12.9862 8.63354L14.3729 8.63354C14.7462 8.64688 15.0395 8.94685 15.0395 9.31352L15.0395 10.6869Z"
                                                    fill="none"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                                <path
                                                    d="M4.66699 8L9.33366 8"
                                                    stroke="#ADB7C0"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1"
                                                />
                                            </svg>
                                            <span className="text-[#212A33] text-[14px] font-medium">
                                                Предоплата
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Правая часть*/}
                                <div className="room-card-actions flex items-center gap-5 max-[1200px]:flex-col max-[1200px]:items-stretch max-[650px]:items-start max-[650px]:gap-[15px]">
                                    <div className="hotel-price-block text-right">
                                        <div className="hotel-price text-[26px] font-extrabold leading-[120%] text-[#212A33]">
                                            от 25 925 ₽
                                        </div>
                                        <div className="hotel-price-desc text-[14px] font-medium leading-[120%] text-[#212A33] mt-1">
                                            за 4 ночи
                                        </div>
                                    </div>
                                    <button
                                        className={`btn-book btn-primary`}>
                                        Забронировать
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="hotel-amenities-link w-max flex items-center h-10 px-4 py-3 rounded-[16px] bg-[#F3F7FA] text-[#212A33] text-[14px] font-medium hover:bg-[#E8EDF2] transition-colors duration-200"
                        >
                            Посмотреть еще 4 варианта
                        </button>


                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomSelectionCard;
