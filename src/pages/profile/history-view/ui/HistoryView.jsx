import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Layout from "../../ui/Layout/Layout";
import Content from "../../ui/Content/Content";
import Aside from "../../ui/Aside/Aside";
import Buy from "../../ui/Buy/Buy";
import Tourist from "./Tourist/Tourist";
import Buyer from "./Buyer/Buyer";
import Room from "./Room/Room";
import Button from "../../ui/Button/Button";
import { DateIcon, RoomIcon, ContactsIcon, CancelIcon } from "../../ui/icons";
import { getTourOrder } from "@/shared/api/orderApi";

import styled from "./HistoryView.module.css";

const MONTHS_RU_SHORT = [
  "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
  "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
];

const formatDateToShort = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return "";
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes(".")) {
    const parts = s.split(".");
    if (parts.length !== 3) return "";
    [dd, mm, yyyy] = parts.map(Number);
    mm -= 1;
  } else {
    const parts = s.split("-");
    if (parts.length !== 3) return "";
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1;
  }
  if (!Number.isFinite(yyyy) || !Number.isFinite(mm) || !Number.isFinite(dd)) return "";
  const d = new Date(yyyy, mm, dd);
  if (Number.isNaN(d.getTime())) return "";
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return month ? `${d.getDate()} ${month}` : "";
};

const formatReturnFromDate = (dateStr, nights) => {
  if (!dateStr || !Number.isFinite(nights) || nights < 0) return "";
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes(".")) {
    const parts = s.split(".");
    if (parts.length !== 3) return "";
    [dd, mm, yyyy] = parts.map(Number);
    mm = mm - 1;
  } else {
    const parts = s.split("-");
    if (parts.length !== 3) return "";
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1;
  }
  if (!Number.isFinite(yyyy) || !Number.isFinite(mm) || !Number.isFinite(dd)) return "";
  const d = new Date(yyyy, mm, dd);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + nights);
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return month ? `${d.getDate()} ${month}` : "";
};

const formatTime = (timeStr) => {
  if (!timeStr) return "";
  return String(timeStr).split(":").slice(0, 2).join(":").trim();
};

/** Сегмент перелёта из API заявки → формат для сайдбара Buy (как в Checkout). */
const orderSegmentToDisplay = (segment) => {
  if (!segment)
    return {
      companyName: "—",
      companyLogo: "",
      flightNumber: "",
      departureDateShort: "—",
      departureTime: "",
      arrivalDateShort: "—",
      arrivalTime: "",
    };
  return {
    companyName: segment.company_name || "Авиакомпания",
    companyLogo: segment.company_logo || "/assets/img/tours/airline-placeholder.svg",
    flightNumber: segment.flight_number || "",
    departureDateShort: formatDateToShort(segment.departure_date) || "—",
    departureTime: formatTime(segment.departure_time),
    arrivalDateShort: formatDateToShort(segment.arrival_date) || "—",
    arrivalTime: formatTime(segment.arrival_time),
  };
};

function operatorLogoByName(name) {
  const n = String(name || "").toLowerCase();
  if (n.includes("pegas")) return "/assets/img/tours/pegastouristik_logo.png";
  if (n.includes("coral")) return "/assets/img/tours/coraltravel_logo.svg";
  if (n.includes("funsun") || n.includes("fun") || n.includes("sun"))
    return "/assets/img/tours/funsun_logo.svg";
  return "/assets/img/tours/coraltravel_logo.svg";
}

const HistoryView = () => {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ["tourOrder", id],
    queryFn: () => getTourOrder(id),
    enabled: Boolean(id),
  });

  const d = order?.detail;
  const hotelName = d?.hotel?.name ?? d?.hotel_name ?? "—";
  const pageTitle = order ? `Тур · ${hotelName}` : "Тур · Voyage Belek Golf & Spa Hotel";
  const bookingNumber = order?.id != null ? order.id : "402 435";
  const operatorName =
    d?.operator != null && typeof d.operator === "object"
      ? (d.operator.name ?? d.operator_name ?? "Туроператор")
      : (d?.operator_name ?? "Туроператор");
  const operatorLogo =
    d?.operator != null && typeof d.operator === "object" && d.operator?.logo
      ? d.operator.logo
      : operatorLogoByName(operatorName);

  const p = order?.payer;
  const buyerFromOrder = {
    profile: {
      last_name: p?.last_name ?? "",
      first_name: p?.first_name ?? "",
      passport_series_number: p?.passport_series_number ?? "",
      passport_issue_date: p?.passport_issue_date ?? "",
      passport_valid_until: p?.passport_valid_until ?? "",
      email: p?.email ?? "",
      address: p?.address ?? "",
    },
    phone: p?.phone ?? "",
  };

  /** Данные для Room: номер (room_type, placement), описание отеля (hotel_description), картинки, перелёты. */
  const roomType = d?.room_type ?? "";
  const placement = d?.placement ?? "";
  const hotelImages = Array.isArray(d?.pictures) ? d.pictures : [];
  const tourDataForRoom = {
    hotelDescription: d?.hotel_description ?? "",
  };
  /** Приводим flight_item из API (сегменты backward) к формату, ожидаемому RoomFlights. */
  const flightItem = order?.flight_item;
  const backwardSegments = Array.isArray(flightItem?.backward) ? flightItem.backward : [];
  const backwardForFlights = backwardSegments.map((seg) => ({
    company: {
      name: seg.company_name ?? "Авиакомпания",
      logo: seg.company_logo || "",
    },
    number: seg.flight_number ?? "",
    departure: {
      date: seg.departure_date ?? "",
      time: seg.departure_time ?? "",
      port: { shortName: seg.departure_place ?? "", name: seg.departure_place ?? "" },
    },
    arrival: {
      date: seg.arrival_date ?? "",
      time: seg.arrival_time ?? "",
      port: { shortName: seg.arrival_place ?? "", name: seg.arrival_place ?? "" },
    },
    baggage: seg.baggage ?? null,
    onDemand: false,
  }));
  const flightsData = backwardForFlights.length
    ? { flights: [{ backward: backwardForFlights, isDefault: true }] }
    : null;

  /** Пропсы для сайдбара Buy (тот же формат, что в Checkout). */
  const departure = d?.departure;
  const departureName = typeof departure === "string" ? departure : departure?.name ?? "";
  const country = d?.hotel?.country?.name ?? "";
  const tourTitle = `${departureName || "—"} — ${country || "—"}`;
  const adults = d?.adults ?? 0;
  const roomTitle = [roomType || placement || "Номер", `${adults || 0} взрослых`].filter(Boolean).join(" / ");
  const df = flightItem?.date_forward;
  const db = flightItem?.date_backward;
  const dateStr = d?.date != null ? String(d.date).slice(0, 10) : "";
  const departureShort = df ? formatDateToShort(String(df).slice(0, 10)) : formatDateToShort(dateStr) || "—";
  const returnShort = db ? formatDateToShort(String(db).slice(0, 10)) : formatReturnFromDate(dateStr, d?.nights ?? 0) || "—";
  const nights = d?.nights ?? 0;
  const mealObj = d?.meal;
  const meal = typeof mealObj === "string" ? mealObj : (mealObj?.russianName ?? mealObj?.name ?? "Без питания");
  const price = d?.price ?? 0;
  const fuelCharge = d?.fuel_charge ?? 0;
  const currency = d?.currency || "RUB";
  const currencySymbol = currency === "RUB" ? "₽" : currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;
  const flightsDisplay = backwardSegments.map(orderSegmentToDisplay);
  const buyProps = {
    tourTitle,
    roomTitle,
    departureShort,
    returnShort,
    nights,
    meal,
    price,
    fuelCharge,
    currencySymbol,
    flights: flightsDisplay,
  };

  if (isLoading || !id) {
    return (
      <div className="personal container">
        <h1 className="profile__title">Загрузка...</h1>
        <Layout>
          <Content />
          <Aside><Buy {...buyProps} /></Aside>
        </Layout>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="personal container">
        <h1 className="profile__title">Заявка не найдена</h1>
        <Layout>
          <Content />
          <Aside><Buy {...buyProps} /></Aside>
        </Layout>
      </div>
    );
  }

  return (
    <div className="personal container">
      <h1 className="profile__title">{pageTitle}</h1>
      <Layout>
        <Content>
          <div className={styled.final}>
            <div className={styled.success}>
              <div className={styled.success__wrapper}>
                <article className={styled.succes__plate}>
                  Номер брони #{bookingNumber}
                </article>
                <div className={styled.tourOperator}>
                  <div className={styled.tourOperator__icon}>
                    <img
                      className={styled.tourOperator__image}
                      src={operatorLogo}
                      alt="Логотип туроператора"
                    />
                  </div>
                  <div className={styled.tourOperator__info}>
                    <span className={styled.tourOperator__name}>
                      Ваш туроператор
                    </span>
                    <h5 className={styled.tourOperator__title}>
                      {operatorName}
                    </h5>
                  </div>
                </div>
              </div>
              <div className={styled.success__buttons}>
                <Button>Скачать подтверждение бронирования</Button>
                <Button className={styled.button__print}>Распечатать</Button>
              </div>
            </div>
            <div className={styled.booking}>
              <h2 className={styled.booking__title}>
                Управление бронированием
              </h2>
              <p className={styled.booking__desc}>
                Если это не противоречит условиям вашего тарифа, вы можете
                изменить:
              </p>
              <ul className={styled.booking__list}>
                <li className={styled.booking__item}>
                  <DateIcon className={styled.booking__icon} />
                  <span className={styled.booking__itemName}>
                    Изменить даты
                  </span>
                </li>
                <li className={styled.booking__item}>
                  <RoomIcon className={styled.booking__icon} />
                  <span className={styled.booking__itemName}>
                    Изменить номер
                  </span>
                </li>
                <li className={styled.booking__item}>
                  <ContactsIcon className={styled.booking__icon} />
                  <span className={styled.booking__itemName}>
                    Изменить контакты
                  </span>
                </li>
                <li className={styled.booking__item}>
                  <CancelIcon className={styled.booking__icon} />
                  <span className={styled.booking__itemName}>
                    Отменить бронирование
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className={styled.person}>
            <h3 className={styled.person__title}>Данные туристов</h3>

            <Tourist travelers={order?.travelers ?? []} />
          </div>
          <div className={styled.person}>
            <h3 className={styled.person__title}>Покупатель</h3>

            <Buyer buyer={buyerFromOrder} />
          </div>
          <Room
            roomType={roomType}
            placement={placement}
            hotelImages={hotelImages}
            tourData={tourDataForRoom}
            flightsData={flightsData}
            hotelData={null}
          />
        </Content>
        <Aside>
          <Buy {...buyProps} />
        </Aside>
      </Layout>
    </div>
  );
};

export default HistoryView;
