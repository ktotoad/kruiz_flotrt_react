"use client";

import { useState } from 'react';
import { useNavigate, useLocation } from '@/shared/lib/router';
import styled from "./Buy.module.css";
import { createTourOrder } from '@/shared/api/orderApi';

const MONTHS_RU_SHORT = [
  'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
  'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек',
];

/** Ключ в localStorage для id выбранного тура при бронировании */
export const BOOKING_TOUR_ID_KEY = 'kuda_booking_tour_id';
/** Ключ в localStorage для id созданной заявки (после нажатия «Купить онлайн») */
export const BOOKING_ORDER_ID_KEY = 'kuda_booking_order_id';
/** Ключ в localStorage для валюты при отложенном бронировании (после 401) */
export const BOOKING_CURRENCY_KEY = 'kuda_booking_currency';

/** Парсит дату из ISO (YYYY-MM-DD) или DD.MM.YYYY, возвращает "d Мес" или ''. */
const formatReturnDateShort = (dateStr, nights) => {
  if (!dateStr || !Number.isFinite(nights) || nights < 0) return '';
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes('.')) {
    const parts = s.split('.');
    if (parts.length !== 3) return '';
    [dd, mm, yyyy] = parts.map(Number);
  } else {
    const parts = s.split('-');
    if (parts.length !== 3) return '';
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1;
  }
  if (!Number.isFinite(yyyy) || !Number.isFinite(mm) || !Number.isFinite(dd)) return '';
  const d = new Date(yyyy, mm, dd);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + nights);
  const day = d.getDate();
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return month ? `${day} ${month}` : '';
};

const Buy = ({
  tourId = null,
  country = '',
  departure = '',
  adults = 0,
  date = '',
  dateWithDay = '',
  dateIso = '',
  nights = 0,
  meal = 'Без питания',
  price = 0,
  fuelCharge = 0,
  currencySymbol = '₽',
  currency = 'RUB',
  returnDate: returnDateProp = '', // если передан из родителя (из перелётов) — используем его
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const totalPrice = price + fuelCharge;

  const returnDateComputed = formatReturnDateShort(dateIso, nights);
  const returnDate = returnDateProp || returnDateComputed;

  /**
   * По нажатию «Купить онлайн» создаём заявку в БД (POST /api/order/tours/),
   * сохраняем tour_id и order_id в localStorage и переходим в оформление.
   * При 401 — редирект на логин с возвратом на текущую страницу.
   */
  const handleBuyClick = async () => {
    const id = tourId != null ? Number(tourId) : NaN;
    if (!Number.isFinite(id)) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const order = await createTourOrder(id, currency || 'RUB');
      if (order?.id != null) {
        localStorage.setItem(BOOKING_ORDER_ID_KEY, String(order.id));
        navigate(`/profile/checkout/${order.id}`);
      } else {
        setSubmitError('Не удалось создать заявку');
      }
    } catch (e) {
      if (e?.status === 401 || e?.status === 403) {
        localStorage.setItem(BOOKING_TOUR_ID_KEY, String(id));
        localStorage.setItem(BOOKING_CURRENCY_KEY, currency || 'RUB');
        navigate(`/login?from=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
        return;
      }
      setSubmitError(e?.message || 'Не удалось создать заявку');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styled.buy}>
      <h4 className={styled.buy__title}>
        {country || 'Страна'} <span className={styled.title__gray}>из {departure || 'Город'}</span> · {adults} {adults === 1 ? 'взрослый' : adults > 1 && adults < 5 ? 'взрослых' : 'взрослых'}
      </h4>
      <div className={styled.back_and_forth}>
        <div className={styled.date}>
          <h5 className={styled.date__title}>Вылет</h5>
          <p className={styled.date__value}>{date || '—'}</p>
        </div>
        <div className={styled.date__info}>
          <p className={styled.nights}>{nights} {nights === 1 ? 'ночь' : nights > 1 && nights < 5 ? 'ночи' : 'ночей'}</p>
          <div className={styled.strip}></div>
          <div className={styled.food}>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3.9375 1.5V3.375"
                stroke="#212A33"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3.9375 5.4375V10.5"
                stroke="#212A33"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.25 1.5L5.625 3.75C5.625 4.19755 5.44721 4.62677 5.13074 4.94324C4.81427 5.25971 4.38505 5.4375 3.9375 5.4375C3.48995 5.4375 3.06072 5.25971 2.74426 4.94324C2.42779 4.62677 2.25 4.19755 2.25 3.75L2.625 1.5"
                stroke="#212A33"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.5625 7.5H6.9375C6.9375 7.5 7.5 2.25 9.5625 1.5V10.5"
                stroke="#212A33"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className={styled.food__text}>{meal}</p>
          </div>
        </div>
        <div className={styled.date}>
          <h5 className={styled.date__title}>Обратно</h5>
          <p className={styled.date__value}>{returnDate || '—'}</p>
        </div>
      </div>
      <div className={styled.buy__info}>
        <div className={styled.info__wrapper}>
          <div className={styled.room__price}>
            <p className={styled.room__price_value}>{totalPrice.toLocaleString()} {currencySymbol}</p>
            <div className={styled.room__price_text}>за номер</div>
          </div>
          <div className={styled.guarantee}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8.97754 1.5C4.83754 1.5 1.47754 4.86 1.47754 9C1.47754 13.14 4.83754 16.5 8.97754 16.5C13.1175 16.5 16.4775 13.14 16.4775 9C16.4775 4.86 13.125 1.5 8.97754 1.5ZM11.79 9.2625L9.00004 12.435L8.67004 12.81C8.21254 13.3275 7.83754 13.1925 7.83754 12.495V9.525H6.56254C5.98504 9.525 5.82754 9.1725 6.21004 8.7375L9.00004 5.565L9.33004 5.19C9.78754 4.6725 10.1625 4.8075 10.1625 5.505V8.475H11.4375C12.015 8.475 12.1725 8.8275 11.79 9.2625Z"
                fill="url(#paint0_linear_471_25356)"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_471_25356"
                  x1="1.47754"
                  y1="1.76786"
                  x2="16.0975"
                  y2="6.49783"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#71D766" />
                  <stop offset="1" stopColor="#53B948" />
                </linearGradient>
              </defs>
            </svg>
            <p className={styled.guarantee__text}>Гарантия мест в отеле</p>
          </div>
        </div>
        <ul className={styled.price__list}>
          <li className={styled.price}>
            <p className={styled.price__name}>Стоимость тура</p>
            <p className={styled.price__value}>{price.toLocaleString()} {currencySymbol}</p>
          </li>
          {fuelCharge > 0 && (
            <li className={styled.price}>
              <p className={styled.price__name}>Топливный сбор</p>
              <p className={styled.price__value}>{fuelCharge.toLocaleString()} {currencySymbol}</p>
            </li>
          )}
        </ul>
      </div>
      {submitError && (
        <p className={styled.buy__error} role="alert">
          {submitError}
        </p>
      )}
      <button
        type="button"
        className={styled.buy__button}
        onClick={handleBuyClick}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Создание заявки…' : 'Купить онлайн'}
      </button>
    </div>
  );
};

export default Buy;
