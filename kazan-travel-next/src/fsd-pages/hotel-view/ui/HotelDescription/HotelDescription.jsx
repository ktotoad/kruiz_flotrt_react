"use client";

// src/ui/HotelDescription/HotelDescription.jsx
import React, { useState, useRef } from 'react';

const HotelDescription = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef(null);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="hotel-description-card border border-[#E8EDF2] rounded-[40px] bg-white p-[30px] mb-7">
      <h2 className="hotel-description-title text-[26px] font-bold text-[#212A33] mb-4">
        Об отеле
      </h2>

      <p className="hotel-description-text text-[#212A33] text-base mb-6">
        Отель Nevskiy Eclectic расположен в центральной части Санкт-Петербурга. В пешей доступности расположены станция метро Площадь Восстания и Московский вокзал.
        Любители шоппинга непременно оценят крупные торговые центры, расположенные неподалеку — «Галерея» и «Невский Центр». К услугам гостей множество кафе и ресторанов, достопримечательности исторического Петербурга и удобная инфраструктура.
      </p>
      <p className="hotel-description-text text-[#212A33] text-base mb-6">
        Любители шоппинга непременно оценят крупные торговые центры, расположенные неподалеку — «Галерея» и «Невский Центр». К услугам гостей множество кафе и ресторанов, достопримечательности исторического Петербурга и удобная инфраструктура.
      </p>


      <div
        ref={contentRef}
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-[200px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        style={{ maxHeight: isExpanded ? `${contentRef.current?.scrollHeight}px` : '0' }}
      >
        <p className="hotel-description-text text-[#212A33] text-base mb-6">
          В отеле созданы все условия для комфортного проживания: современные номера с качественной мебелью, удобная кровать и рабочее место. В ванной комнате — душ, фен и бесплатные туалетно-косметические принадлежности.
        </p>
        <p className="hotel-description-text text-[#212A33] text-base mb-6">
          Персонал говорит на нескольких языках и готов помочь с организацией экскурсий, заказом такси или бронированием билетов. Для гостей также доступна камера хранения и прачечная.
        </p>
      </div>


      <button
        onClick={toggleExpand}
        className="hotel-more-button flex items-center w-max h-[40px] px-[16px] py-[12px] rounded-[16px] bg-[#F3F7FA] text-[14px] text-[#212A33] font-medium hover:bg-[#E8EDF2] transition-colors"
        aria-expanded={isExpanded}
      >
        {isExpanded ? 'Свернуть' : 'Развернуть'}
      </button>
    </div>
  );
};

export default HotelDescription;