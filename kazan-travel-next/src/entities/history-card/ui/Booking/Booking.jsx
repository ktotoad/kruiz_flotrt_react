"use client";

import { useState } from "react";
import {
  DateIcon,
  RoomIcon,
  ContactsIcon,
  CancelIcon,
} from "@/pages/profile/ui/icons";
import BookingRequestModal from "@/shared/ui/booking-request-modal";
import styled from "./Booking.module.css";

const ACTIONS = [
  { id: "dates", title: "Изменить даты", Icon: DateIcon },
  { id: "room", title: "Изменить номер", Icon: RoomIcon },
  { id: "contacts", title: "Изменить контакты", Icon: ContactsIcon },
  { id: "cancel", title: "Отменить бронирование", Icon: CancelIcon },
  // { id: "confirm", title: "Скачать подтверждение", Icon: CancelIcon },
];

const Booking = ({ className }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeActionTitle, setActiveActionTitle] = useState("");

  const openModal = (title) => {
    setActiveActionTitle(title);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className={[styled.booking, className].filter(Boolean).join(" ")}>
      <ul className={styled.booking__list}>
        {ACTIONS.map(({ id, title, Icon }) => (
          <li
            key={id}
            className={styled.booking__item}
            onClick={() => openModal(title)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal(title);
              }
            }}
          >
            <Icon className={styled.booking__icon} />
            <span className={styled.booking__itemName}>{title}</span>
          </li>
        ))}
      </ul>

      {isModalOpen && (
        <BookingRequestModal
          isOpen={isModalOpen}
          actionTitle={activeActionTitle}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default Booking;
