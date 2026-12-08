"use client";


import React from 'react';

const HotelPolicies = () => {
  return (
    <div className="hotel-policies-card border border-[#E8EDF2] rounded-[40px] bg-white p-[30px_50px] mb-7">
      <h2 className="hotel-policies-title text-[26px] font-bold leading-[120%] text-[#212A33] mb-[25px]">
        Условия размещения
      </h2>
      <div className="hotel-policy-item mb-6">
        <div className="hotel-policy-checkin-out bg-[#F3F7FA] rounded-[16px] px-5 py-[9px] text-[#212A33] text-[16px] font-medium">
          Заезд с 14:00, выезд до 12:00
        </div>
      </div>
      <div className="hotel-policy-item mb-6">
        <p className="hotel-policy-payment text-[#212A33] text-[16px] font-medium">
          Как платить в отеле:{" "}
          <span className="font-bold">Наличные, Visa, Mastercard, Мир</span>
        </p>
      </div>
      <div className="hotel-policies-divider my-[25px] h-[1px] bg-[#E8EDF2]" />
      <h3 className="hotel-policies-additional-title text-[16px] font-medium text-[#212A33] mb-6">
        Дополнительные платежи
      </h3>
      <p className="hotel-policies-note text-[#212A33] text-[16px] leading-[140%] mb-5">
        *С 1 января 2025 г. на территории Санкт-Петербурга действует туристический налог. Налоговый кодекс дополнен главой 33.1 - ФЗ от 12 июля 2024 г. N 176-ФЗ. Туристический налог взимается со средств размещения и включается в стоимость проживания гостей отеля.
      </p>
      <p className="hotel-policies-note text-[#212A33] text-[16px] leading-[140%]">
        **Регистрация иностранных граждан - 300 руб. за человека.
      </p>
    </div>
  );
};

export default HotelPolicies;