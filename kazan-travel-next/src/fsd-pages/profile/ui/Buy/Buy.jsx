"use client";

import styled from "./Buy.module.css";
import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { useCheckoutServices } from "@/pages/profile/model/checkoutServices";

const nightsWord = (n) => {
  if (n === 1) return "ночь";
  if (n >= 2 && n <= 4) return "ночи";
  return "ночей";
};

const defaultFlight = {
  companyName: "—",
  companyLogo: "",
  flightNumber: "",
  isCharter: false,
  departureDateShort: "—",
  departureTime: "",
  arrivalDateShort: "—",
  arrivalTime: "",
};

/** Собирает строку для отображения: дата и при наличии время */
const dateTimeDisplay = (dateShort, time) =>
  dateShort && time ? `${dateShort}, ${time}` : dateShort || time || "—";

const FlightBlock = ({ flight, nightsStr, meal, index }) => {
  const fl = { ...defaultFlight, ...(flight || {}) };
  const departureDisplay = dateTimeDisplay(fl.departureDateShort, fl.departureTime);
  const departureData = departureDisplay.split(',');
  const arrivalDisplay = dateTimeDisplay(fl.arrivalDateShort, fl.arrivalTime);
  const arrivalData = arrivalDisplay.split(',');
  return (
    <div className={styled.back_and_forth__Container}>
      <div className={styled.back_and_forth__header}>
        <p className={styled.back_and_forth__header_text}>{index == 0 ? 'Туда' : "Обратно"}</p> 
        <div className={styled.back_and_forth__headerWrapper}>
          <div className={styled.back_and_forth__headerInfo}>
            <h4 className={styled.back_and_forth__headerInfoTitle}>
              {fl.companyName}
            </h4>
            <p className={styled.back_and_forth__headerInfoDesc}>
              {fl.isCharter ? <span style={{ fontWeight: "900" }}>Чартер</span> : null}
              {fl.isCharter && fl.flightNumber ? " · " : null}
              {fl.flightNumber ? `Рейс ${fl.flightNumber}` : null}
              {!fl.isCharter && !fl.flightNumber ? "—" : null}
            </p>
          </div>
          <img
            src={fl.companyLogo || "/assets/img/tours/airline-placeholder.svg"}
            alt=""
            className={styled.back_and_forth__headerImage}
            onError={(e) => { e.target.src = "/assets/img/tours/airline-placeholder.svg"; }}
          />
        </div>
      </div>
      <div className={styled.back_and_forth}>
        <div className={styled.date}>
          <h5 className={styled.date__title}>Вылет</h5>
          <p className={styled.date__value}>{departureData[1]}</p>
          <h5 className={styled.date__title}>{departureData[0]}</h5>
        </div>
        <div className={styled.date__info}>
          <p className={styled.nights}>{nightsStr}</p>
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
          <h5 className={styled.date__title}>Прилёт</h5>
          <p className={styled.date__value}>{arrivalData[0]}</p>
          <h5 className={styled.date__title}>{arrivalData[0]}</h5>
        </div>
      </div>
    </div>
  );
};

const Buy = ({
    tourTitle = "— — —",
    roomTitle = "Номер / 0 взрослых",
    departureShort = "—",
    returnShort = "—",
    nights = 0,
    meal = "Без питания",
    price = 0,
    fuelCharge = 0,
    currencySymbol = "₽",
    flights = [],
}) => {
  const selectedServices = useProfileStore((s) => s.selectedServices) || [];
  const { services } = useCheckoutServices();
  const servicesTotal = selectedServices.reduce((sum, id) => {
    const service = services.find((s) => s.id === id);
    return sum + (service?.priceNumber ?? 0);
  }, 0);

  const nightsStr = nights ? `${nights} ${nightsWord(nights)}` : "—";
  const priceNum = typeof price === "number" ? price : 0;
  const fuelNum = typeof fuelCharge === "number" ? fuelCharge : 0;
  const totalPrice = priceNum + fuelNum + servicesTotal;
  const priceFormatted = priceNum.toLocaleString();
  const fuelFormatted = fuelNum.toLocaleString();
  const servicesFormatted = servicesTotal.toLocaleString();
  const totalFormatted = totalPrice.toLocaleString();

  return (
    <div className={styled.buy}>
      <div className={styled.header}>
        <div className={styled.header__item}>
          <span className={styled.header__name}>Зарубежный тур</span>
          <h4 className={styled.buy__title}>{tourTitle}</h4>
        </div>
        <div className={styled.header__item}>
          <span className={styled.header__name}>Номер</span>
          <h4 className={styled.buy__title}>
            {roomTitle}
          </h4>
        </div>
      </div>

      <div className={styled.back_and_forth}>
        <div className={styled.date}>
          <h5 className={styled.date__title}>Вылет</h5>
          <p className={styled.date__value}>{departureShort}</p>
        </div>
        <div className={styled.date__info}>
          <p className={styled.nights}>{nightsStr}</p>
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
          <p className={styled.date__value}>{returnShort}</p>
        </div>
      </div>
      {flights.map((flight, idx) => (
        <FlightBlock
          key={idx}
          flight={flight}
          nightsStr={nightsStr}
          meal={meal}
          index={idx}
        />
      ))}

      <div className={styled.buy__info}>
        <div className={styled.info__wrapper}>
          <div className={styled.room__price}>
            <p className={styled.room__price_value}>{totalFormatted} {currencySymbol}</p>
            <div className={styled.room__price_text}>за номер</div>
          </div>
        </div>
        <ul className={styled.price__list}>
          <li className={styled.price}>
            <p className={styled.price__name}>Стоимость тура</p>
            <p className={styled.price__value}>{priceFormatted} {currencySymbol}</p>
          </li>
          <li className={styled.price}>
            <p className={styled.price__name}>Топливный сбор</p>
            <p className={styled.price__value}>{fuelFormatted} {currencySymbol}</p>
          </li>
          {servicesTotal > 0 && (
            <li className={styled.price}>
              <p className={styled.price__name}>Услуги</p>
              <p className={styled.price__value}>{servicesFormatted} {currencySymbol}</p>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Buy;
