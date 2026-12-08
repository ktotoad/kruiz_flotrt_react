"use client";

import React, { useRef, useEffect, useState } from "react";
import TourTicket from "@/entities/tour-ticket/ui/TourTicket";

const TicketsList = ({ tickets, isOpen, tour }) => {
  const SCROLL_VIEWPORT_RATIO = 0.72;
  const OPEN_VERTICAL_PADDING = 20; // top + bottom (10 + 10)
  const rootRef = useRef(null);
  const scrollRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const [scrollMaxHeight, setScrollMaxHeight] = useState(0);
  const [containerMaxHeight, setContainerMaxHeight] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMoreThanThree = tickets.length > 3;
  const visibleTickets = hasMoreThanThree ? tickets.slice(0, 3) : tickets;
  const hiddenTickets = hasMoreThanThree ? tickets.slice(3) : [];

  useEffect(() => {
    if (!isOpen) {
      setScrollMaxHeight(0);
      setContainerMaxHeight(0);
      setIsExpanded(false);
      return;
    }

    if (!scrollRef.current) return;

    const calculateHeights = () => {
      const scrollEl = scrollRef.current;
      const buttonEl = toggleBtnRef.current;
      if (!scrollEl) return;

      const contentHeight = scrollEl.scrollHeight;
      const viewportCap = Math.round(window.innerHeight * SCROLL_VIEWPORT_RATIO);
      const nextScrollMaxHeight = Math.min(contentHeight, viewportCap);

      const buttonHeight = hasMoreThanThree ? (buttonEl?.offsetHeight || 0) : 0;
      const gap = hasMoreThanThree ? 14 : 0; // .card__tickets-list gap
      const nextContainerMaxHeight =
        nextScrollMaxHeight + buttonHeight + gap + OPEN_VERTICAL_PADDING;

      setScrollMaxHeight(nextScrollMaxHeight);
      setContainerMaxHeight(nextContainerMaxHeight);
    };

    calculateHeights();

    const ro = new ResizeObserver(() => {
      calculateHeights();
    });

    ro.observe(scrollRef.current);
    if (toggleBtnRef.current) ro.observe(toggleBtnRef.current);
    window.addEventListener("resize", calculateHeights);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", calculateHeights);
    };
  }, [isOpen, tickets, isExpanded, hasMoreThanThree]);

  return (
    <div
      ref={rootRef}
      className={`card__tickets-list ${isOpen ? "open" : ""}`}
      style={{ maxHeight: isOpen ? `${containerMaxHeight}px` : "0px" }}
    >
      <div
        ref={scrollRef}
        className="card__tickets-scroll"
        style={{ maxHeight: `${scrollMaxHeight}px` }}
      >
        <ul className="card__tickets-primary">
          {visibleTickets.map((ticket, index) => (
            <li key={index} className="card__ticket-item">
              <TourTicket ticket={ticket} tour={tour} />
            </li>
          ))}
        </ul>

        {hasMoreThanThree && (
          <ul className={`card__tickets-extra ${isExpanded ? "open" : ""}`}>
            {hiddenTickets.map((ticket, index) => (
              <li key={`hidden-${index}`} className="card__ticket-item">
                <TourTicket ticket={ticket} tour={tour} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {hasMoreThanThree && isOpen && (
        <button
          ref={toggleBtnRef}
          type="button"
          className="card__tickets-toggle-btn"
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? "Скрыть" : "Показать еще"}
        </button>
      )}
    </div>
  );
};

export default TicketsList;
