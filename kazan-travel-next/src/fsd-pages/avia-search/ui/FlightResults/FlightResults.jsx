"use client";

// src/components/AviaSearch/ui/FlightResults/FlightResults.jsx
import React, { useState } from 'react';
import FlightCard from './FlightCard';

const ForwardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-5 h-5">
    <path d="M34.3 85.3h7.8L61.7 54h21.5c3.3 0 5.9-2.6 5.9-5.9 0-3.3-2.6-5.9-5.9-5.9H61.8L42.2 10.8h-7.8l9.8 31.3H22.6l-5.9-7.8h-5.9l4 13.7-3.9 13.7h5.9l5.9-7.8h21.5l-9.9 31.4z" fill="currentColor" />
  </svg>
);

const ReturnIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-5 h-5">
    <path d="M34.3 85.3h7.8L61.7 54h21.5c3.3 0 5.9-2.6 5.9-5.9 0-3.3-2.6-5.9-5.9-5.9H61.8L42.2 10.8h-7.8l9.8 31.3H22.6l-5.9-7.8h-5.9l4 13.7-3.9 13.7h5.9l5.9-7.8h21.5l-9.9 31.4z" fill="currentColor" transform="scale(-1, 1) translate(-100, 0)" />
  </svg>
);

const mockFlights = [
  {
    id: '1',
    airline: 'Аэрофлот',
    airlineLogo: '/assets/img/airlines/aeroflot.png',
    price: '12 648 ₽',
    departureCity: 'Казань',
    departureAirport: 'Казань (KZN), Терминал 1',
    departureCode: 'KZN',
    departureTime: '22:30',
    departureDate: '26 сен, пт',
    arrivalCity: 'Санкт-Петербург',
    arrivalAirport: 'Пулково (LED), Терминал 1',
    arrivalCode: 'LED',
    arrivalTime: '00:50',
    arrivalDate: '27 сен, сб',
    duration: '2 ч 20 мин',
    isDirect: true,
    baggageInfo: 'Без багажа, Ручная кладь 10 кг',
    refundPolicy: 'Обмен билета платный, Без возврата',
    flightNumber: 'SU 1234',
    aircraft: 'Airbus A320',
  },
  {
    id: '2',
    airline: 'Nordwind',
    airlineLogo: '/assets/img/airlines/nordwind.jpg',
    price: '11 200 ₽',
    departureCity: 'Казань',
    departureAirport: 'Казань (KZN), Терминал 1',
    departureCode: 'KZN',
    departureTime: '06:15',
    departureDate: '26 сен, пт',
    arrivalCity: 'Санкт-Петербург',
    arrivalAirport: 'Пулково (LED), Терминал 1',
    arrivalCode: 'LED',
    arrivalTime: '08:30',
    arrivalDate: '26 сен, пт',
    duration: '2 ч 15 мин',
    isDirect: true,
    baggageInfo: 'Без багажа, Ручная кладь 10 кг',
    refundPolicy: 'Обмен билета платный, Без возврата',
    flightNumber: '5N 1538',
    aircraft: 'Boeing 737',
  },
  {
    id: '3',
    airline: 'Аэрофлот',
    airlineLogo: '/assets/img/airlines/aeroflot.png',
    price: '14 900 ₽',
    departureCity: 'Казань',
    departureAirport: 'Казань (KZN), Терминал 1',
    departureCode: 'KZN',
    departureTime: '10:45',
    departureDate: '26 сен, пт',
    arrivalCity: 'Санкт-Петербург',
    arrivalAirport: 'Пулково (LED), Терминал 1',
    arrivalCode: 'LED',
    arrivalTime: '13:10',
    arrivalDate: '26 сен, пт',
    duration: '2 ч 25 мин',
    isDirect: true,
    baggageInfo: 'С багажом, Ручная кладь 10 кг',
    refundPolicy: 'Обмен билета платный, Возврат за доплату',
    flightNumber: 'S7 5678',
    aircraft: 'Airbus A321',
  },
  {
    id: '4',
    airline: 'Nordwind',
    airlineLogo: '/assets/img/airlines/nordwind.jpg',
    price: '11 800 ₽',
    departureCity: 'Казань',
    departureAirport: 'Казань (KZN), Терминал 1',
    departureCode: 'KZN',
    departureTime: '18:20',
    departureDate: '26 сен, пт',
    arrivalCity: 'Санкт-Петербург',
    arrivalAirport: 'Пулково (LED), Терминал 1',
    arrivalCode: 'LED',
    arrivalTime: '20:40',
    arrivalDate: '26 сен, пт',
    duration: '2 ч 20 мин',
    isDirect: true,
    baggageInfo: 'Без багажа, Ручная кладь 10 кг',
    refundPolicy: 'Обмен билета платный, Без возврата',
    flightNumber: 'U6 9012',
    aircraft: 'Airbus A320',
  },
  {
    id: '5',
    airline: 'Аэрофлот',
    airlineLogo: '/assets/img/airlines/aeroflot.png',
    price: '14 900 ₽',
    departureCity: 'Казань',
    departureAirport: 'Казань (KZN), Терминал 1',
    departureCode: 'KZN',
    departureTime: '10:45',
    departureDate: '26 сен, пт',
    arrivalCity: 'Санкт-Петербург',
    arrivalAirport: 'Пулково (LED), Терминал 1',
    arrivalCode: 'LED',
    arrivalTime: '13:10',
    arrivalDate: '26 сен, пт',
    duration: '2 ч 25 мин',
    isDirect: true,
    baggageInfo: 'С багажом, Ручная кладь 10 кг',
    refundPolicy: 'Обмен билета платный, Возврат за доплату',
    flightNumber: 'S7 5678',
    aircraft: 'Airbus A321',
  },
];

const forwardRoute = {
  title: 'Казань — Санкт-Петербург',
  date: '26 сентября, пятница',
};

const returnRoute = {
  title: 'Санкт-Петербург — Казань',
  date: '2 октября, воскресенье',
};

const COLUMN_WIDTH = 1080;
const SHIFT_PX = 770;

const FlightResults = () => {
  const [activeColumn, setActiveColumn] = useState('forward');

  return (
    <div className="flight-results flex gap-1">

      <div
        className={`flight-results-wrapper w-[${COLUMN_WIDTH}px] bg-white flex-shrink-0 transition-all duration-300 ease-in-out ${activeColumn === 'forward'
            ? 'opacity-100 scale-100'
            : 'opacity-30 scale-[0.97]'
          }`}
        {...(activeColumn !== 'forward' && {
          role: 'button',
          tabIndex: 0,
          onClick: () => setActiveColumn('forward'),
          onKeyDown: (e) => e.key === 'Enter' && setActiveColumn('forward'),
          'aria-label': `Выбрать направление: ${forwardRoute.title}`,
          style: { cursor: 'pointer' },
        })}
      >
        <div className="flight-results__header mb-[30px] flex items-center justify-between">
          <div>
            <h2 className="flight-results__route text-[#212A33] font-extrabold text-[24px] flex items-center gap-3">
              <span className={activeColumn === 'forward' ? 'text-[#222D75]' : 'text-gray-300'}>
                <ForwardIcon />
              </span>
              {forwardRoute.title}
            </h2>
            <p className="flight-results__date text-[#212A33] font-medium text-[14px] mt-3 ml-[32px]">
              {forwardRoute.date}
            </p>
          </div>
        </div>

        {mockFlights.map((flight, index) => (
          <div key={flight.id} className={index < mockFlights.length - 1 ? 'mb-[30px]' : ''}>
            <FlightCard {...flight} />
          </div>
        ))}
      </div>

      <div
        className={`flight-results-wrapper w-[${COLUMN_WIDTH}px] flex-shrink-0 px-[20px] bg-white relative transition-all duration-300 ease-in-out ${activeColumn === 'return'
            ? 'opacity-100 scale-100 shadow-[20px_0_0_20px_#fff,0_0_16px_0_rgba(0,0,0,0.08)]'
            : 'opacity-30 scale-[0.97]'
          }`}
        style={{
          transform: activeColumn === 'return' ? `translateX(-${SHIFT_PX}px)` : 'translateX(0)',
          zIndex: activeColumn === 'return' ? 20 : 10,
        }}
        {...(activeColumn !== 'return' && {
          role: 'button',
          tabIndex: 0,
          onClick: () => setActiveColumn('return'),
          onKeyDown: (e) => e.key === 'Enter' && setActiveColumn('return'),
          'aria-label': `Выбрать направление: ${returnRoute.title}`,
          style: { cursor: 'pointer' },
        })}
      >
        <div className="flight-results__header mb-[30px] flex items-center justify-between">
          <div>
            <h2 className="flight-results__route text-[#212A33] font-extrabold text-[24px] flex items-center gap-3">
              <span className={activeColumn === 'return' ? 'text-[#222D75]' : 'text-gray-300'}>
                <ReturnIcon />
              </span>
              {returnRoute.title}
            </h2>
            <p className="flight-results__date text-[#212A33] font-medium text-[14px] mt-3 ml-[32px]">
              {returnRoute.date}
            </p>
          </div>
        </div>

        {mockFlights.slice(0, 3).map((flight, index) => (
          <div key={`ret-${flight.id}`} className={index < 2 ? 'mb-[30px]' : ''}>
            <FlightCard {...flight} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlightResults;