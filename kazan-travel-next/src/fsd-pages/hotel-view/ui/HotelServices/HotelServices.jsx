"use client";

import React from 'react';

const HotelServices = () => {
  return (
    <div className="hotel-services-section flex flex-col gap-9 p-7.5 border border-[#E8EDF2] rounded-[40px] bg-white mb-18">
      
      {/* Заголовок секции */}
      <div className="hotel-services-header flex flex-wrap justify-between items-center gap-4 px-5">
        <h2 className="hotel-services-title text-[#212A33] text-[26px] font-bold">Услуги</h2>
        <p className="hotel-services-subtitle text-[#ADB7C0] text-[14px] font-medium">
          Оплачиваются на месте, полный список уточните в отеле
        </p>
      </div>

      {/* Список услуг */}
      <ul className="hotel-services-list flex flex-col gap-6">

        {/* Услуга: Дополнительная кровать */}
        <li className="hotel-service-item flex items-center gap-5 pt-6 border-t border-[#E8EDF2] px-5 max-[768px]:flex-col max-[768px]:items-start">
          <div className="hotel-service-icon">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16.25 26.25V12.5H32.5C33.8261 12.5 35.0979 13.0268 36.0355 13.9645C36.9732 14.9021 37.5 16.1739 37.5 17.5V26.25" stroke="url(#paint0_linear_1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2.5 32.5V7.5" stroke="url(#paint1_linear_1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2.5 26.25H37.5V32.5" stroke="url(#paint2_linear_1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16.25 12.5H2.5" stroke="url(#paint3_linear_1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="paint0_linear_1" x1="32.655" y1="31.4062" x2="18.0752" y2="17.0494" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint1_linear_1" x1="3.272" y1="41.875" x2="1.92148" y2="41.8406" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint2_linear_1" x1="29.52" y1="34.8437" x2="26.0755" y2="22.5532" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint3_linear_1" x1="13.115" y1="13.875" x2="12.876" y2="11.7813" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="hotel-service-content flex flex-col">
            <h3 className="hotel-service-name text-[#212A33] text-[18px] font-bold mb-3">Дополнительная кровать</h3>
            <p className="hotel-service-description text-[#ADB7C0] text-[14px] font-medium">
              <span className="hotel-service-price font-bold">2500 ₽</span> c гостя за ночь. Максимальное количество дополнительных кроватей 1
            </p>
          </div>
        </li>

        {/* Услуга: Детское питание */}
        <li className="hotel-service-item flex items-center gap-5 pt-6 border-t border-[#E8EDF2] px-5 max-[768px]:flex-col max-[768px]:items-start">
          <div className="hotel-service-icon">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13.125 5V11.25" stroke="url(#paint0_linear_2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M13.125 18.125V35" stroke="url(#paint1_linear_2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17.5 5L18.75 12.5C18.75 13.9918 18.1574 15.4226 17.1025 16.4775C16.0476 17.5324 14.6168 18.125 13.125 18.125C11.6332 18.125 10.2024 17.5324 9.14752 16.4775C8.09263 15.4226 7.5 13.9918 7.5 12.5L8.75 5" stroke="url(#paint2_linear_2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M31.875 25H23.125C23.125 25 25 7.5 31.875 5V35" stroke="url(#paint3_linear_2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="paint0_linear_2" x1="13.897" y1="13.5937" x2="12.5595" y2="13.4574" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint1_linear_2" x1="13.897" y1="41.3281" x2="12.5475" y2="41.2772" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint2_linear_2" x1="16.185" y1="23.0469" x2="4.47467" y2="16.6514" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
                <linearGradient id="paint3_linear_2" x1="29.88" y1="46.25" x2="18.4501" y2="44.1259" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#222D75"/>
                  <stop offset="1" stopColor="#222D75"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="hotel-service-content flex flex-col">
            <h3 className="hotel-service-name text-[#212A33] text-[18px] font-bold mb-3">Детское питание</h3>
            <p className="hotel-service-description text-[#ADB7C0] text-[14px] font-medium">
              <span className="hotel-service-price font-bold">720 ₽</span> завтрак. Возраст ребенка 7 – 12 лет.
            </p>
          </div>
        </li>

        {/* Услуга: Трансфер от аэропорта */}
        <li className="hotel-service-item flex items-center gap-5 pt-6 border-t border-[#E8EDF2] px-5 max-[768px]:flex-col max-[768px]:items-start">
          <div className="hotel-service-icon">
            <svg width="40" height="40" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="paint_linear_0_t" x1="14.9886808" x2="7.23735952" y1="12.8917818" y2="3.21958065" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_1_t" x1="15.9855614" x2="5.40693569" y1="23.9479599" y2="11.6943398" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_2_t" x1="3.45766664" x2="2.53398895" y1="8.70837402" y2="8.16888428" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_3_t" x1="19.0416508" x2="18.1179733" y1="8.70837402" y2="8.16888428" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_4_t" x1="1.41533315" x2="0.367538214" y1="1.375" y2="0.151033878" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_5_t" x1="11.7480001" x2="10.8349447" y1="5.95837402" y2="4.35851669" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_6_t" x1="7.62300014" x2="6.70994473" y1="15.125" y2="13.5251427" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
                <linearGradient id="paint_linear_7_t" x1="15.8730001" x2="14.9599447" y1="15.125" y2="13.5251427" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(49.1711,142.493,235.816)" offset="0" stopOpacity="1"/>
                  <stop stopColor="rgb(0,213.488,255)" offset="1" stopOpacity="1"/>
                </linearGradient>
              </defs>
              <g id="vuesax/linear/car">
                <path d="M7.78185 2.59418C5.49935 2.59418 4.99518 3.73084 4.70185 5.12418L3.66602 10.0833L18.3327 10.0833L17.2968 5.12418C17.0035 3.73084 16.4993 2.59418 14.2168 2.59418L7.78185 2.59418Z" fill="none" stroke="url(#paint_linear_0_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M18.2962 20.1667L16.5728 20.1667C15.5828 20.1667 15.4453 19.745 15.2712 19.2225L15.0878 18.6725C14.8312 17.9209 14.6662 17.4167 13.3462 17.4167L8.65285 17.4167C7.33285 17.4167 7.14035 17.985 6.91118 18.6725L6.72785 19.2225C6.55368 19.745 6.41618 20.1667 5.42618 20.1667L3.70285 20.1667C2.60285 20.1667 1.74118 19.2409 1.84201 18.1684L2.35535 12.5859C2.48368 11.2109 2.74951 10.0834 5.15118 10.0834L16.8478 10.0834C19.2495 10.0834 19.5153 11.2109 19.6437 12.5859L20.157 18.1684C20.2578 19.2409 19.3962 20.1667 18.2962 20.1667Z" fill="none" stroke="url(#paint_linear_1_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3.66667 7.33337L2.75 7.33337" stroke="url(#paint_linear_2_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M19.2507 7.33337L18.334 7.33337" stroke="url(#paint_linear_3_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M0 0L1.83333 0" stroke="url(#paint_linear_4_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" transform="matrix(0,1,-1,0,11,2.75)"/>
                <path d="M9.625 4.58337L12.375 4.58337" stroke="url(#paint_linear_5_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M5.5 13.75L8.25 13.75" stroke="url(#paint_linear_6_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M13.75 13.75L16.5 13.75" stroke="url(#paint_linear_7_t)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </g>
            </svg>
          </div>
          <div className="hotel-service-content flex flex-col gap-1">
            <h3 className="hotel-service-name text-[#212A33] text-[18px] font-bold mb-2">Трансфер от аэропорта</h3>
            <p className="hotel-service-description text-[#ADB7C0] text-[14px] font-medium">
              <span className="hotel-service-price font-bold">2500 ₽</span> c гостя за ночь. Максимальное количество дополнительных кроватей 1
            </p>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default HotelServices;