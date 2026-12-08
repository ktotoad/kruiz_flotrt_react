"use client";

import React, {useEffect} from 'react';
import { TourLink } from '@/shared/ui/TourLink/TourLink';
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";
import "./TourTicket.css"

const dataFormatter = (tour={}, ticket) => {
  const newTour = Object.assign({}, tour) ;
  newTour.tickets = [ticket];
  console.log("tour to favorite- ",newTour);
  return newTour;
}

const TourTicket = ({ ticket, actions = true , tour}) => {
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  let tourForFav = {};
  const isSaved = isFavorite(tour?.id);
  
  const roomLineParts = [];
  if (ticket.roomName) roomLineParts.push(ticket.roomName);

  const peopleParts = [];
  if (Number.isFinite(ticket.adults)) peopleParts.push(`${ticket.adults} взрослых`);
  if (Number.isFinite(ticket.childs) && ticket.childs > 0) peopleParts.push(`${ticket.childs} детей`);
  const peopleLine = peopleParts.length > 0 ? peopleParts.join(' + ') : '';

  if (peopleLine) roomLineParts.push(peopleLine);
  if (!ticket.roomName && ticket.placement) roomLineParts.unshift(ticket.placement);
  const roomLine = roomLineParts.filter(Boolean).join(' / ');

  const extraInfoParts = [];
  if (Number.isFinite(ticket.flightNights) && ticket.flightNights > 0) {
    extraInfoParts.push(`в дороге ${ticket.flightNights} ноч.`);
  }
  if (Number.isFinite(ticket.fuelCharge) && ticket.fuelCharge > 0) {
    extraInfoParts.push(`топл. сбор ${ticket.fuelCharge.toLocaleString()} ${ticket.currency || ''}`.trim());
  }
  if (ticket.isPromo) extraInfoParts.push('промо');
  const extraInfo = extraInfoParts.join(' · ');

  useEffect(()=>{
    tourForFav = dataFormatter(tour , ticket);
    console.log(tourForFav)
  }, [tour])

  return (
    <article className="card__ticket ticket">
      <div className="ticket__wrapper">
        <div className="ticket__info">
          <div className="ticket__operator">
            <img src={ticket.operatorLogo} alt={ticket.operatorName} className="ticket__operator-logo" />
          </div>

          <div className="ticket__flight ticket__flight--outbound">
            <div className="ticket__flight-label">{ticket.outboundFlight.label}</div>
            <div className="ticket__flight-info">
              <div className="ticket__flight-airline">
                <img
                  src={ticket.outboundFlight.airlineLogo}
                  alt={ticket.outboundFlight.airlineName }
                  className="ticket__flight-airline-logo"
                  onError={(e) => {
                    e.target.src = '/assets/img/tours/airline-placeholder.svg';
                  }}
                />
                <div className="ticket__flight-details">
                  <h3 className="ticket__flight-details-title">{ticket.outboundFlight.airlineName || 'Авиакомпания'}</h3>
                  {ticket.outboundFlight.code ? (
                    <span className="ticket__flight-code">Рейс: {ticket.outboundFlight.code}</span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="ticket__flight ticket__flight--return">
            <div className="ticket__flight-label">{ticket.returnFlight.label}</div>
            <div className="ticket__flight-info">
              <div className="ticket__flight-airline">
                <img
                  src={ticket.returnFlight.airlineLogo }
                  alt={ticket.returnFlight.airlineName }
                  className="ticket__flight-airline-logo"
                  onError={(e) => {
                    e.target.src = '/assets/img/tours/airline-placeholder.svg';
                  }}
                />
                <div className="ticket__flight-details">
                  <h3 className="ticket__flight-details-title">{ticket.returnFlight.airlineName || 'Авиакомпания'}</h3>
                  {ticket.returnFlight.code ? (
                    <span className="ticket__flight-code">Рейс: {ticket.returnFlight.code}</span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="ticket__duration">
            <div className="ticket__nights">{ticket.nights}</div>
            <div className="ticket__date">{ticket.date}</div>
          </div>
        </div>

        <div className="ticket__details">
          <div className="ticket__hotel">
            <div className="ticket__hotel-meal">{ticket.meal}</div>
            <div className="ticket__hotel-room">{roomLine}</div>
            {extraInfo ? (
              <div className="ticket__hotel-room" style={{ color: '#ADB7C0' }}>
                {extraInfo}
              </div>
            ) : null}
          </div>

          {actions && <div className="ticket__actions">
            <div className="ticket__price">
              <span className="ticket__price-title">Стоимость</span>
              <span className="ticket__price-value">{ticket.price.toLocaleString()} {ticket.currency}</span>
            </div>

            <div className="ticket__buttons">
              <TourLink tourId={ticket.tourId} className="ticket__select-btn">Выбрать</TourLink>
              <button className={`ticket__favorite-btn ${isSaved ? 'active' : ''}`} aria-label="Добавить в избранное" onClick={()=>{
                toggleFavorite(dataFormatter(tour, ticket));
                console.log(dataFormatter(tour, ticket))
              }}>
                <svg
                      className="card__like-icon"
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.39775 15.4605L15.0953 9.7629C16.4953 8.36295 16.7018 6.05982 15.377 4.58858C15.0451 4.219 14.6415 3.9209 14.1906 3.71247C13.7398 3.50405 13.2512 3.38967 12.7546 3.37632C12.2581 3.36297 11.7641 3.45092 11.3026 3.63481C10.8412 3.8187 10.4221 4.09468 10.0709 4.4459L9 5.51678L8.0754 4.59218C6.67545 3.19223 4.37232 2.98568 2.90108 4.31051C2.5315 4.64236 2.2334 5.04603 2.02497 5.49689C1.81655 5.94775 1.70217 6.43636 1.68882 6.93288C1.67547 7.42941 1.76342 7.92345 1.94731 8.38486C2.1312 8.84627 2.40718 9.26538 2.7584 9.61661L8.60226 15.4605C8.70774 15.566 8.85082 15.6252 9 15.6252C9.14919 15.6252 9.29226 15.566 9.39775 15.4605V15.4605Z"
                        stroke="#ADB7C0"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
              </button>
            </div>
          </div>}
        </div>
      </div>
    </article>
  );
};

export default TourTicket;