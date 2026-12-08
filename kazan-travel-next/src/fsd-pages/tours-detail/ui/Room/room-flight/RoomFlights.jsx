"use client";

import styled from "./RoomFlights.module.css";

const MONTHS_RU_SHORT = [
  'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
  'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек',
];

const DAYS_RU_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

/** Приводит дату к ISO (YYYY-MM-DD). Поддерживает DD.MM.YYYY и YYYY-MM-DD. */
const parseDateToISO = (dateStr) => {
  if (!dateStr) return '';
  const s = String(dateStr).trim();
  if (s.length === 10 && s.includes('-')) return s;
  const parts = s.split('.');
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  return s;
};

const formatDateWithDay = (dateStr) => {
  const iso = parseDateToISO(dateStr);
  if (!iso) return '';
  const [yyyy, mm, dd] = iso.split('-');
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  const dayName = DAYS_RU_SHORT[d.getDay()];
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return `${d.getDate()} ${month}, ${dayName}`;
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  // "HH:MM", "HH:MM:SS" или "03:45 +1" — берём только часы и минуты
  return String(timeStr).split(':').slice(0, 2).join(':').trim();
};

const calculateDuration = (departureDate, departureTime, arrivalDate, arrivalTime) => {
  if (!departureDate || !departureTime || !arrivalDate || !arrivalTime) return '';
  const depIso = parseDateToISO(departureDate);
  const arrIso = parseDateToISO(arrivalDate);
  const depTimeOnly = formatTime(departureTime);
  const arrTimeOnly = formatTime(arrivalTime);
  if (!depIso || !arrIso || !depTimeOnly || !arrTimeOnly) return '';
  try {
    const dep = new Date(`${depIso}T${depTimeOnly}`);
    const arr = new Date(`${arrIso}T${arrTimeOnly}`);
    const diffMs = arr - dep;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0 && diffMinutes > 0) {
      return `${diffHours} ч ${diffMinutes} мин в пути`;
    } else if (diffHours > 0) {
      return `${diffHours} ч в пути`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} мин в пути`;
    }
    return '';
  } catch (e) {
    return '';
  }
};

const RoomFlights = ({ flightsData = null }) => {
  const flightsList = Array.isArray(flightsData)
    ? flightsData
    : flightsData?.flights;
  if (!flightsList?.length || flightsData?.error) {
    return null;
  }
  // Вариант с isDefault: true или первый в списке
  const flightOption = flightsList.find((f) => f.isDefault === true) || flightsList[0];
  const backwardFlights = Array.isArray(flightOption?.backward) ? flightOption.backward : [];
  const forwardFlights = Array.isArray(flightOption?.forward) ? flightOption.forward : [];


  const renderFlight = (direction, isReturn, index) => {
    if (!direction) return null;
    
    const company = direction.company || {};
    const companyName = company.name || 'Авиакомпания';
    const companyLogo = company.logo || company.thumb || '/assets/img/tours/airline-placeholder.svg';
    const flightNumber = direction.number || '';
    const isCharter = direction.onDemand || false;
    
    const departure = direction.departure || {};
    const arrival = direction.arrival || {};
    
    const depPort = departure.port || {};
    const arrPort = arrival.port || {};
    
    const depCode = depPort.shortName || depPort.id || '';
    const arrCode = arrPort.shortName || arrPort.id || '';
    const depName = depPort.name || '';
    const arrName = arrPort.name || '';
    
    const depDate = departure.date || '';
    const depTime = formatTime(departure.time || '');
    const arrDate = arrival.date || '';
    const arrTime = formatTime(arrival.time || '');
    
    const duration = calculateDuration(depDate, departure.time, arrDate, arrival.time);
    const baggage = direction.baggage ? `${direction.baggage} кг - багаж включен` : '';

    return (
      <li key={isReturn ? `backward-${index}` : `forward-${index}`} className={styled.flight}>
        <div className={styled.laggage}>
          <div className={styled.laggage__wrapper}>
            <div
              className={styled.laggage__logo}
              style={{
                backgroundImage: `url(${companyLogo})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
              }}
              onError={(e) => {
                e.target.style.backgroundImage = 'url(/assets/img/tours/airline-placeholder.svg)';
              }}
            ></div>
            <div className={styled.callsign}>
              <h3 className={styled.callsign__title}>{companyName}</h3>
              {flightNumber ? (
                <p className={styled.callsign__number}>Рейс {flightNumber}</p>
              ) : null}
            </div>
            {isCharter && (
              <div className={styled.category}>
                <p className={styled.category__text}>Чартер</p>
              </div>
            )}
          </div>
          {baggage && (
            <div className={styled.laggage__container}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <mask
                  id="mask0_471_25387"
                  style={{ maskType: "luminance" }}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="14"
                  height="14"
                >
                  <path d="M0 0H14V14H0V0Z" fill="white" />
                </mask>
                <g mask="url(#mask0_471_25387)">
                  <path
                    d="M11.2656 13.4531H2.73437C1.52625 13.4531 0.546875 12.4738 0.546875 11.2656V7.10937C0.546875 5.90125 1.52625 4.92187 2.73437 4.92187H11.2656C12.4738 4.92187 13.4531 5.90125 13.4531 7.10937V11.2656C13.4531 12.4738 12.4738 13.4531 11.2656 13.4531Z"
                    stroke="#212A33"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4.8125 2.73437V1.64062C4.8125 1.03657 5.3022 0.546874 5.90625 0.546874H8.09375C8.69783 0.546874 9.1875 1.03657 9.1875 1.64062V2.73437"
                    stroke="#212A33"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M3.82812 11.2656V7.10937"
                    stroke="#212A33"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.1719 7.10937V11.2656"
                    stroke="#212A33"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
              <p className={styled.laggage__text}>{baggage}</p>
            </div>
          )}
        </div>
        <div className={styled.departure}>
          <div className={styled.time__bar}>
            <p className={styled.name}>{depCode}</p>
            <p className={styled.time}>{depTime}</p>
            <p className={styled.date}>{formatDateWithDay(depDate)}</p>
          </div>
          <div className={styled.air__toute}>
            <div className={styled.toute__wrapper}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.5869 14.6598L5.12084 17.9729C5.59169 18.4143 6.19233 18.6921 6.8336 18.7651C7.47487 18.838 8.12257 18.7022 8.68052 18.3778L22.875 10.1252L21.1275 7.98945C20.6742 7.43538 20.0377 7.06169 19.3329 6.93586C18.6282 6.81004 17.9017 6.94039 17.2846 7.30336L13.125 9.75021L7.49998 7.87521L5.9532 8.53811C5.83748 8.58771 5.7361 8.66564 5.65842 8.76472C5.58074 8.8638 5.52925 8.98084 5.5087 9.10505C5.48814 9.22926 5.49919 9.35665 5.54083 9.47547C5.58246 9.59429 5.65333 9.70072 5.74691 9.78494L8.62498 12.3752L5.99998 13.8752L3.37498 12.7502L1.80441 13.4233C1.68988 13.4724 1.58938 13.5492 1.512 13.6469C1.43461 13.7446 1.38278 13.86 1.3612 13.9827C1.33961 14.1055 1.34894 14.2316 1.38834 14.3498C1.42775 14.4681 1.49599 14.5746 1.5869 14.6598Z"
                  fill="#ADB7C0"
                />
              </svg>

              {duration && <p className={styled.toute__time}>{duration}</p>}

              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.25 11.2246V6.29053C2.25 6.17169 2.27824 6.05455 2.33239 5.94877C2.38655 5.84298 2.46506 5.75158 2.56147 5.6821C2.65787 5.61261 2.76941 5.56703 2.88689 5.54911C3.00437 5.53118 3.12443 5.54143 3.23717 5.57902L4.5 5.99996L6 8.81246L9 9.74996V6.29053C9 6.17169 9.02824 6.05455 9.08239 5.94877C9.13655 5.84298 9.21506 5.75158 9.31147 5.6821C9.40787 5.61261 9.51941 5.56703 9.63689 5.54911C9.75437 5.53118 9.87443 5.54143 9.98717 5.57902L11.25 5.99996L14.25 11.25L18.8029 12.5147C19.4347 12.6902 19.9916 13.0678 20.3884 13.5898C20.7852 14.1119 21 14.7495 21 15.4052V18.75L4.44111 14.1135C3.81071 13.937 3.25535 13.5591 2.85974 13.0375C2.46414 12.5159 2.25 11.8792 2.25 11.2246Z"
                  fill="#ADB7C0"
                />
              </svg>
            </div>
            <div className={styled.strip}></div>
            <div className={styled.toute__wrapper}>
              <p className={styled.airport}>{depName || depCode}</p>
              <p className={styled.airport}>{arrName || arrCode}</p>
            </div>
          </div>
          <div className={styled.time__bar}>
            <p className={styled.name}>{arrCode}</p>
            <p className={styled.time}>{arrTime}</p>
            <p className={styled.date}>{formatDateWithDay(arrDate)}</p>
          </div>
        </div>
      </li>
    );
  };

  return (
    <ul className={styled.flights}>
      {forwardFlights.map((segment, idx) => renderFlight(segment, true, idx))}

      {backwardFlights.map((segment, idx) => renderFlight(segment, true, idx))}
      {backwardFlights.length === 0 && (
        <li className={styled.flight}>
          <p style={{ padding: '20px', textAlign: 'center', color: '#adb7c0' }}>
            Информация о перелётах недоступна
          </p>
        </li>
      )}
    </ul>
  );
};

export default RoomFlights;
