"use client";

import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';

const FlightCard = ({
  id,
  airline,
  airlineLogo,
  price,
  departureAirport,
  departureCity,
  departureCode,
  departureTime,
  departureDate,
  arrivalAirport,
  arrivalCity,
  arrivalCode,
  arrivalTime,
  arrivalDate,
  duration,
  isDirect,
  baggageInfo,
  refundPolicy,
  flightNumber,
  aircraft,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);


  useLayoutEffect(() => {
    if (!contentRef.current) return;
    setContentHeight(contentRef.current.scrollHeight);
  }, [isOpen]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setContentHeight(el.scrollHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toggleDetails = () => setIsOpen(!isOpen);

  return (
    <div className={`flight-card-container w-full overflow-hidden border border-[#E8EDF2] rounded-[28px] transition-[border-radius] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]`}>
      <div className={`flight-card flex p-2 transition-[background-color] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isOpen ? 'bg-[rgba(243,247,250,1)]' : 'bg-white'}`}>
        {/* левая часть логотип, цена, багаж */}
        <div className="flight-card-header flex flex-col items-start pt-[5px] pr-[17px] pb-[5px] pl-[10px]">
          <div className="flight-price-inner mb-[15px] flex items-center gap-[10px]">
            <div className="flight-logo w-[28px] h-[28px] rounded-[10px] overflow-hidden flex-shrink-0">
              <img
                src={airlineLogo}
                alt={airline}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="price-value text-[#212A33] font-extrabold text-2xl">{price}</p>
          </div>
          <div className={`baggage-info flex items-center gap-2 rounded-[28px] px-4 py-2 transition-colors duration-300 ${isOpen ? 'bg-white' : 'bg-[#F3F7FA]'}`}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#212A33]">
              <path d="M11.2656 13.4531H2.73437C1.52625 13.4531 0.546875 12.4738 0.546875 11.2656V7.10937C0.546875 5.90125 1.52625 4.92187 2.73437 4.92187H11.2656C12.4738 4.92187 13.4531 5.90125 13.4531 7.10937V11.2656C13.4531 12.4738 12.4738 13.4531 11.2656 13.4531Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4.8125 2.73437V1.64062C4.8125 1.03657 5.3022 0.546874 5.90625 0.546874H8.09375C8.69783 0.546874 9.1875 1.03657 9.1875 1.64062V2.73437" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3.82812 11.2656V7.10937" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10.1719 7.10937V11.2656" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="baggage-text text-[#212A33] font-medium text-sm">{baggageInfo}</span>
          </div>
        </div>

        {/* центр маршрут */}
        <div className="flight-info">
          <div className="flight-segment">
            <div className="flight-route grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              {/* вылет */}
              <div className={`departure text-center flex flex-col justify-center rounded-[22px] h-[90px] min-w-[100px] transition-colors duration-300 ${isOpen ? 'bg-white' : 'bg-[#F3F7FA]'}`}>
                <p className="airport-code text-[#222D75] font-medium text-sm">{departureCode}</p>
                <p className="departure-time text-[#212A33] font-medium text-xl">{departureTime}</p>
                <p className="departure-date text-[#ADB7C0] font-medium text-xs">{departureDate}</p>
              </div>

              {/* детали маршрута */}
              <div className="route-details w-[260px]">
                <div className="route-line flex items-center justify-between gap-1 mb-2">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none">
                    <path d="M1.58665 14.6596L5.12059 17.9726C5.59144 18.4141 6.19209 18.6919 6.83336 18.7648C7.47463 18.8377 8.12232 18.7019 8.68028 18.3775L22.8747 10.125L21.1273 7.98921C20.674 7.43514 20.0374 7.06144 19.3327 6.93562C18.6279 6.8098 17.9014 6.94015 17.2844 7.30312L13.1247 9.74996L7.49973 7.87496L5.95295 8.53787C5.83723 8.58746 5.73586 8.66539 5.65817 8.76447C5.58049 8.86355 5.529 8.98059 5.50845 9.10481C5.4879 9.22902 5.49895 9.35641 5.54058 9.47523C5.58221 9.59405 5.65309 9.70047 5.74667 9.7847L8.62473 12.375L5.99973 13.875L3.37473 12.75L1.80417 13.4231C1.68963 13.4721 1.58913 13.549 1.51175 13.6467C1.43437 13.7443 1.38254 13.8598 1.36095 13.9825C1.33936 14.1052 1.34869 14.2314 1.3881 14.3496C1.4275 14.4678 1.49575 14.5743 1.58665 14.6596Z" fill="rgb(172.797,182.649,192.5)" fillRule="nonzero" />
                  </svg>
                  <span className="duration text-[#212A33] font-medium text-xs whitespace-nowrap">
                    {duration} в пути{isDirect ? ', прямой' : ''}
                  </span>
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none">
                    <path d="M2.25 11.2246L2.25 6.29059C2.25 6.17175 2.27824 6.05461 2.33239 5.94883C2.38654 5.84304 2.46506 5.75164 2.56147 5.68216C2.65787 5.61267 2.76941 5.56709 2.88689 5.54917C3.00437 5.53124 3.12443 5.5415 3.23717 5.57908L4.5 6.00002L6 8.81252L9 9.75002L9 6.29059C9 6.17175 9.02824 6.05461 9.08239 5.94883C9.13655 5.84304 9.21506 5.75164 9.31147 5.68216C9.40787 5.61267 9.51941 5.56709 9.63689 5.54917C9.75437 5.53124 9.87443 5.5415 9.98717 5.57908L11.25 6.00002L14.25 11.25L18.8029 12.5147C19.4347 12.6902 19.9916 13.0679 20.3884 13.5899C20.7852 14.1119 21 14.7496 21 15.4053L21 18.75L4.44111 14.1135C3.81071 13.937 3.25535 13.5591 2.85974 13.0376C2.46414 12.516 2.25 11.8793 2.25 11.2246Z" fill="rgb(172.797,182.649,192.5)" fillRule="nonzero" />
                  </svg>
                </div>
                <div className="route-separator h-[4px] w-full rounded-full bg-[#dee2e6] mb-3"></div>
                <div className="route-airports flex justify-between text-[#ADB7C0] font-medium text-xs">
                  <span>{departureCity}</span>
                  <span>{arrivalCity}</span>
                </div>
              </div>

              {/* прилет */}
              <div className={`arrival text-center flex flex-col justify-center rounded-[22px] h-[90px] min-w-[100px] transition-colors duration-300 ${isOpen ? 'bg-white' : 'bg-[#F3F7FA]'}`}>
                <p className="airport-code text-[#222D75] font-medium text-sm">{arrivalCode}</p>
                <p className="arrival-time text-[#212A33] font-medium text-xl">{arrivalTime}</p>
                <p className="arrival-date text-[#ADB7C0] font-medium text-xs">{arrivalDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* правая часть действия */}
        <div className="flight-actions flex flex-col justify-center gap-[10px] pl-[30px] pr-[35px]">
          <button
            className="flight-action-btn flex items-center gap-[8px] text-[#ADB7C0] font-medium text-[12px] hover:text-[#212A33] transition-colors duration-200"
            onClick={() => console.log('Сохранить', id)}
          >
            <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none">
              <path d="M13.4181 8.67813C14.6625 7.43373 14.8461 5.38651 13.6684 4.07874C13.3735 3.75022 13.0146 3.48524 12.6139 3.29998C12.2131 3.11471 11.7788 3.01304 11.3374 3.00117C10.8961 2.98931 10.4569 3.06749 10.0468 3.23095C9.63665 3.3944 9.26411 3.63971 8.95191 3.95191L8 4.90381L7.17813 4.08194C5.93374 2.83753 3.88651 2.65394 2.57874 3.83157C2.25022 4.12654 1.98524 4.48536 1.79998 4.88613C1.61471 5.28689 1.51304 5.7212 1.50117 6.16256C1.48931 6.60392 1.56749 7.04307 1.73094 7.45321C1.8944 7.86335 2.13971 8.23589 2.45191 8.5481L7.64645 13.7426C7.74022 13.8364 7.86739 13.8891 8 13.8891C8.13261 13.8891 8.25979 13.8364 8.35356 13.7426L13.4181 8.67813Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
            Сохранить
          </button>

          <button
            className="flight-action-btn flex items-center gap-[8px] text-[#ADB7C0] font-medium text-[12px] hover:text-[#212A33] transition-colors duration-200"
            onClick={() => console.log('Поделиться', id)}
          >
            <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none">
              <path d="M10.96 5.93335C13.36 6.14002 14.34 7.37335 14.34 10.0733L14.34 10.16C14.34 13.14 13.1467 14.3334 10.1667 14.3334L5.82665 14.3334C2.84665 14.3334 1.65332 13.14 1.65332 10.16L1.65332 10.0733C1.65332 7.39335 2.61999 6.16002 4.97999 5.94002" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M7.58667 0L0 0" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" transform="matrix(0,1,-1,0,8,1.74667)" />
              <path d="M10.2333 3.23333L7.99994 1L5.7666 3.23333" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
            Поделиться
          </button>

          <button
            className={`flight-action-btn flex items-center gap-[8px] font-medium text-[12px] transition-colors duration-200 ${isOpen ? 'text-[#222D75]' : 'text-[#212A33] hover:text-[#222D75]'}`}
            onClick={toggleDetails}
            aria-expanded={isOpen}
            aria-controls={`details-${id}`}
          >
            <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none">
              <path
                d="M9.99967 14.6666C13.333 14.6666 14.6663 13.3333 14.6663 9.99998L14.6663 5.99998C14.6663 2.66665 13.333 1.33331 9.99967 1.33331L5.99967 1.33331C2.66634 1.33331 1.33301 2.66665 1.33301 5.99998L1.33301 9.99998C1.33301 13.3333 2.66634 14.6666 5.99967 14.6666L9.99967 14.6666Z"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <g className={`origin-center transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
                <path
                  d="M5.64648 7.09332L7.99982 9.43999L10.3532 7.09332"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </g>
            </svg>
            {isOpen ? 'Скрыть' : 'Подробнее'}
          </button>
        </div>

        {/* Выбрать кнопка*/}
        <button
          className={`select-btn w-[94px] h-[90px] flex flex-row justify-center items-center px-[16px] py-[12px] rounded-[22px] text-[#212A33] font-medium text-[14px] transition-colors duration-200 ${isOpen ? 'bg-white hover:bg-[#E8EDF2]' : 'bg-[#F3F7FA] hover:bg-[#E8EDF2]'}`}
          onClick={() => console.log('Выбрать', id)}
        >
          Выбрать
        </button>
      </div>

      <div
        id={`details-${id}`}
        className="flight-details overflow-hidden"
        style={{
          maxHeight: isOpen ? `${contentHeight}px` : '0px',
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'translateY(0px)' : 'translateY(-6px)',
          transition: 'max-height 420ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 220ms ease, transform 260ms ease',
          visibility: isOpen ? 'visible' : 'hidden',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
        aria-hidden={!isOpen}
      >
        <div className="flight-details__divider h-px bg-[#E8EDF2]" />
        <div
          ref={contentRef}
          className="flight-details__content py-5 px-3"
          style={{ background: 'rgba(243, 247, 250, 1)' }}
        >
          <div className="flight-details__segments flex flex-col md:flex-row items-start gap-3 w-full">
            {/* время */}
            <div className="flight-details__time-segment md:w-[100px] w-full flex-shrink-0 flex items-center gap-3">
              <svg viewBox="0 0 12 68" xmlns="http://www.w3.org/2000/svg" width="12" height="68" fill="none" className="shrink-0">
                <rect width="12" height="12" x="0" y="0" rx="4" fill="white" />
                <rect width="10" height="10" x="1" y="1" rx="3" stroke="#ADB7C0" strokeWidth="2" />
                <rect width="2" height="44" x="5" y="12" fill="#ADB7C0" />
                <rect width="12" height="12" x="0" y="56" rx="4" fill="white" />
                <rect width="10" height="10" x="1" y="57" rx="3" stroke="#ADB7C0" strokeWidth="2" />
              </svg>
              <div className="flight-details__time-points flex flex-col justify-between gap-5">
                <div className="flight-details__departure-time">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{departureTime}</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">{departureDate}</div>
                </div>
                <div className="flight-details__arrival-time">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{arrivalTime}</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">{arrivalDate}</div>
                </div>
              </div>
            </div>

            {/* аэропорты */}
            <div className="flight-details__airports md:w-[280px] w-full flex-shrink-0 flex flex-col justify-between gap-5">
              <div className="flight-details__departure-airport">
                <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{departureCity}</div>
                <div className="text-[12px] font-medium text-[#ADB7C0]">{departureAirport}</div>
              </div>
              <div className="flight-details__arrival-airport">
                <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{arrivalCity}</div>
                <div className="text-[12px] font-medium text-[#ADB7C0]">{arrivalAirport}</div>
              </div>
            </div>

            {/* условия */}
            <div className="flight-details__policies md:w-[320px] w-full flex-shrink-0 flex flex-col justify-between gap-5">
              <div className="flex items-center gap-3">
                <div className="flight-details__icon-wrapper flex items-center justify-center w-9 h-9 rounded-[14px] bg-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">
                    <rect width="16" height="16" fill="rgb(255,255,255)" fillOpacity="0" />
                    <path d="M5.74023 3.59301L5.74023 2.46301C5.74023 1.83901 6.24623 1.33301 6.87023 1.33301L9.13023 1.33301C9.75423 1.33301 10.2602 1.83901 10.2602 2.46301L10.2602 3.59301" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M3.59301 14.232C2.34501 14.232 1.33301 13.22 1.33301 11.972L1.33301 7.67797C1.33301 6.42997 2.34501 5.41797 3.59301 5.41797L12.407 5.41797C13.655 5.41797 14.667 6.42997 14.667 7.67797L14.667 11.972C14.667 13.22 13.655 14.232 12.407 14.232L3.59301 14.232Z" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M4.294 0L0 0" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" transform="matrix(0,1,-1,0,4.72266,7.67902)" />
                    <path d="M0 0L4.294 0" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" transform="matrix(0,1,-1,0,11.2773,7.67902)" />
                  </svg>
                </div>
                <div className="flight-details__policy-text flex flex-col">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">Ручная кладь 10 кг — 1 шт</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">{baggageInfo.split(', ')[1] || 'Без багажа'}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flight-details__icon-wrapper flex items-center justify-center w-9 h-9 rounded-[14px] bg-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">
                    <rect width="16" height="16" fill="rgb(255,255,255)" fillOpacity="0" />
                    <path d="M2.38672 3.44L11.6134 3.44C12.7201 3.44 13.6134 4.33334 13.6134 5.44L13.6134 7.65334" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M4.49339 1.33331L2.38672 3.43996L4.49339 5.54665" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M13.6134 12.56L4.38672 12.56C3.28005 12.56 2.38672 11.6667 2.38672 10.56L2.38672 8.34668" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M11.5068 14.6666L13.6135 12.56L11.5068 10.4533" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path opacity="0" transform="matrix(-1,-1.22465e-16,1.22465e-16,-1,16,16)" />
                  </svg>
                </div>
                <div className="flight-details__policy-text flex flex-col">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{refundPolicy.split(', ')[0]}</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">{refundPolicy.split(', ')[1] || 'Без возврата'}</div>
                </div>
              </div>
            </div>

            {/* авиакомпания, длительность */}
            <div className="flight-details__flight-info w-full flex-shrink-0 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flight-logo w-[36px] h-[36px] rounded-[14px] overflow-hidden flex-shrink-0">
                  <img src={airlineLogo} className="w-full h-full object-cover" alt={airline} />
                </div>
                <div className="flight-details__airline-text flex flex-col">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{airline}</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">{flightNumber}, {aircraft}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flight-details__icon-wrapper flex items-center justify-center w-9 h-9 rounded-[14px] bg-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">
                    <rect width="16" height="16" fill="rgb(255,255,255)" fillOpacity="0" />
                    <path d="M7.99967 14.6666C4.31967 14.6666 1.33301 11.68 1.33301 7.99998C1.33301 4.31998 4.31967 1.33331 7.99967 1.33331C11.6797 1.33331 14.6663 4.31998 14.6663 7.99998C14.6663 11.68 11.6797 14.6666 7.99967 14.6666Z" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path d="M10.4729 10.12L8.40626 8.88665C8.04626 8.67332 7.75293 8.15999 7.75293 7.73999L7.75293 5.00665" fillRule="nonzero" stroke="rgb(33,42,51)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
                    <path opacity="0" />
                  </svg>
                </div>
                <div className="flight-details__duration-text flex flex-col">
                  <div className="text-[16px] font-medium text-[#212A33] mb-[5px]">{duration} в пути</div>
                  <div className="text-[12px] font-medium text-[#ADB7C0]">Эконом</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;