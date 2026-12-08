"use client";

import React, { useRef, useEffect, useState } from 'react';
import TourTicket from '@/entities/tour-ticket/ui/TourTicket';

const TicketsList = ({ tickets, isOpen }) => {
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      if (isOpen) {
        // Measure the actual height when opening
        const scrollHeight = contentRef.current.scrollHeight + 30;
        setHeight(scrollHeight);
      } else {
        // Set to 0 when closing
        setHeight(0);
      }
    }
  }, [isOpen, tickets]);

  return (
    <ul 
      ref={contentRef}
      className={`card__tickets-list ${isOpen ? 'open' : ''}`}
      style={{ maxHeight: `${height}px` }}
    >
      {tickets.map((ticket, index) => (
        <li key={index} className="card__ticket-item">
          <TourTicket ticket={ticket} />
        </li>
      ))}
    </ul>
  );
};

export default TicketsList;