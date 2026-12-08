"use client";

import HotelGallerySlider from './ui/HotelGallerySlider/HotelGallerySlider.jsx';
import HotelAmenities from './ui/HotelAmenities/HotelAmenities.jsx';
import HotelDescription from './ui/HotelDescription/HotelDescription.jsx';
import HotelPolicies from './ui/HotelPolicies/HotelPolicies.jsx';
import RoomSelectionCard from './ui/RoomSelectionCard/RoomSelectionCard.jsx';
import Reviews from "@/entities/reviews";
import NearbyHotelsSlider from './ui/NearbyHotelsSlider/NearbyHotelsSlider.jsx';
import HotelServices from './ui/HotelServices/HotelServices.jsx';
import DetailHeader from "./ui/DetailHeader/DetailHeader";


import SaveButton from './ui/SaveButton/SaveButton.jsx';
import ShareButton from './ui/ShareButton/ShareButton.jsx';
import PrimaryButton from './ui/PrimaryButton/PrimaryButton.jsx';

import DetailHeroGallerySlider from "@/shared/ui/DetailHeroGallerySlider";

import ModalGallery from '@/shared/ui/ModalGallery';


import React, { useState } from 'react';

const hotelImages = [
  {
    main: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/0e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f7702.png",
    thumb1: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/6e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f8148.png",
    thumb2: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/4e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f9204.png"
  },
  {
    main: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/1e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f3005.png",
    thumb1: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/4e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f4168.png",
    thumb2: "https://image.qwenlm.ai/public_source/d228a8fc-07b5-42ee-b89d-db7abeb9033a/0e085eb30-a0df-4fe2-ba1b-f1e8ac8ec35f7755.png"
  }
];


const HotelView = () => {
  const [isSaved, setIsSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };


  return (
    <main id="page" className="page">
      <div className="container">

        <div className="hotel-header flex gap-[80px] mb-8 max-[991px]:gap-[40px] max-[768px]:flex-col max-[768px]:gap-[20px]">
          <div className="hotel-header-left flex-1">
            {/* Блок с деталями и действиями */}
            <DetailHeader />


          </div>

          {/* Правая колонка*/}
          <div className="hotel-header-right flex items-center gap-5 justify-self-end max-[992px]:flex-col max-[768px]:flex-row">
            <div className="hotel-price-block text-right">
              <div className="hotel-price text-[26px] font-extrabold leading-[120%] text-[#212A33]">
                от 24 973 ₽
              </div>
              <div className="hotel-price-desc text-[14px] font-medium leading-[120%] text-[#212A33] mt-1">
                за 4 ночи
              </div>
            </div>

            <button className={`btn-primary`}>
              Выбрать отель
            </button>

          </div>
        </div>

        {/* Основной контент*/}
        <div className="hotel-main-content grid grid-cols-10 gap-[80px] max-[1400px]:gap-[40px] max-[992px]:flex max-[992px]:flex-col max-[992px]:gap-[40px]">
          <section className="hotel-gallery-section col-span-7 max-[1200px]:col-span-6 flex flex-col">
            <DetailHeroGallerySlider images={hotelImages} />
            <RoomSelectionCard />
            <Reviews />
            <HotelDescription />
            <HotelPolicies />
            <HotelServices />
          </section>

          <aside className="hotel-booking-sidebar col-span-3 max-[1200px]:col-span-4 flex flex-col">

            {/* Карта отеля */}
            <div className="hotel-map-card relative h-[362px] rounded-[40px] overflow-hidden">
              <div className="hotel-map-card__image absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: 'url(/assets/img/other/hotel-location-map.png)' }}
              />
              <div className="hotel-map-card__button-wrapper absolute inset-0 flex items-center justify-center">
                <button className="hotel-map-card__button w-[180px] h-[78px] flex items-center justify-center px-4 py-3 rounded-[22px] bg-white shadow-[0_4px_34px_rgba(33,42,51,0.2)] text-[#212A33] font-medium text-[16px] leading-[120%] transition-all duration-200 ease-out hover:shadow-[0_6px_40px_rgba(33,42,51,0.25)] active:translate-y-[2px] active:shadow-[0_2px_20px_rgba(33,42,51,0.15)]">
                  Отель на карте
                </button>
              </div>
            </div>

            <HotelAmenities />

          </aside>
        </div>

        <NearbyHotelsSlider />


        <button
          onClick={openModal}
          className="btn-primary"
        >
          Модал
        </button>

        <ModalGallery
          isOpen={isModalOpen}
          onClose={closeModal}
          title="Номер Делюкс"
          description={`Просторный номер площадью 35 м² с панорамным видом на город. В номере есть всё для комфортного проживания: king-size кровать, рабочая зона, мини-бар и современная ванная комната с душевой кабиной.

Номер оформлен в современном стиле с использованием натуральных материалов — дерева, камня и текстиля премиум-класса. Панорамные окна от пола до потолка наполняют пространство естественным светом и открывают захватывающий вид на город.

В номере предусмотрена зона отдыха с удобным диваном и креслом, где можно расслабиться после долгого дня. Рабочая зона оснащена эргономичным столом, комфортным креслом и высокоскоростным Wi-Fi для тех, кто продолжает работать даже в отпуске.

Мини-бар пополняется ежедневно и включает в себя широкий выбор напитков и закусок. Кофемашина с капсулами премиум-класса позволит насладиться ароматным кофе в любое время.

Ванная комната отделана мрамором и оснащена тропическим душем, отдельной ванной, подогревом пола и премиальной косметикой. Предоставляются мягкие халаты и тапочки для каждого гостя.

Дополнительные удобства включают:
• Кондиционер с индивидуальной настройкой температуры
• Систему «умный дом» для управления освещением и шторами
• Сейф для хранения ценностей
• Телевизор с диагональю 55 дюймов и международными каналами
• Звукоизоляцию для максимального комфорта и тишины

Номер подходит как для романтических поездок, так и для деловых визитов. Возможна установка дополнительной кровати для ребёнка.

Услуги консьержа доступны круглосуточно — мы поможем организовать трансфер, забронировать столик в ресторане или составить индивидуальный маршрут по городу.`}
          images={hotelImages}
        />
      </div>
    </main>
  );
};

export default HotelView;