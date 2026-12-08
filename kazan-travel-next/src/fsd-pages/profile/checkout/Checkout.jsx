"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Outlet, useNavigate, useParams, useLocation, useSearchParams } from '@/shared/lib/router';
import { useMediaQuery } from "react-responsive";

import Layout from "../ui/Layout/Layout";
import Content from "../ui/Content/Content";
import Aside from "../ui/Aside/Aside";
import Buy from "../ui/Buy/Buy";
import Steps from "../ui/Steps/Steps";
import Questions from "../ui/Questions";

import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { getTourOrder } from "@/shared/api/orderApi";
import { setCheckoutAccessToken } from "@/shared/lib/checkoutTokenStorage";
import { tourOrderDirectionLabel } from "@/shared/lib/checkoutDirection";
import CheckoutContext, { tourCheckoutValue } from "@/pages/profile/model/CheckoutContext";
import Loader from "@/widgets/loader";

const MONTHS_RU_SHORT = [
  "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
  "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
];

const formatDDMMYYYYShort = (str) => {
  if (!str || typeof str !== "string") return "";
  const parts = String(str).trim().split(".");
  if (parts.length !== 3) return "";
  const [dd, mm, yyyy] = parts.map(Number);
  if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yyyy)) return "";
  const month = MONTHS_RU_SHORT[mm - 1];
  return month ? `${dd} ${month}` : "";
};

const formatDateToShort = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return "";
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes(".")) {
    const parts = s.split(".");
    if (parts.length !== 3) return "";
    [dd, mm, yyyy] = parts.map(Number);
    mm -= 1; // DD.MM.YYYY: месяц 1–12 → для new Date() нужен 0–11
  } else {
    const parts = s.split("-");
    if (parts.length !== 3) return "";
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1; // YYYY-MM-DD: месяц 1–12 → 0–11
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

/** Время из строки "HH:MM" или "HH:MM:SS" → "HH:MM" */
const formatTime = (timeStr) => {
  if (!timeStr) return "";
  return String(timeStr).split(":").slice(0, 2).join(":").trim();
};

/** Статусы, при которых разрешено проходить шаги оформления (остальные → редирект на final). */
const ALLOWED_CHECKOUT_STATUSES = ["draft", "request", "unpayed"];

/** Сегмент перелёта из API заявки (orderApi) → формат для отображения в сайдбаре. */
const orderSegmentToDisplay = (segment) => {
  if (!segment) {
    return {
      companyName: "—",
      companyLogo: "",
      flightNumber: "",
      departureDateShort: "—",
      departureTime: "",
      arrivalDateShort: "—",
      arrivalTime: "",
    };
  }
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

const Checkout = ({ children }) => {
  const isMobile = useMediaQuery({ maxWidth: 992 });
  const { setTourGuests, setPayment, setBuyerFromProfile, setTouristsFromOrder, setSelectedServices } = useProfileStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { orderId } = useParams();

  const idParam = orderId != null ? Number(orderId) : NaN;
  const urlTok = searchParams.get("token");

  const prevCheckoutOrderIdRef = useRef(undefined);
  useEffect(() => {
    if (orderId == null || String(orderId).trim() === "") return;
    const id = String(orderId);
    if (prevCheckoutOrderIdRef.current === id) return;
    prevCheckoutOrderIdRef.current = id;
    useProfileStore.getState().bootstrapCheckoutStepsFromPath(location.pathname);
  }, [orderId, location.pathname]);

  useLayoutEffect(() => {
    if (Number.isFinite(idParam) && urlTok) {
      setCheckoutAccessToken(idParam, urlTok);
    }
  }, [idParam, urlTok]);

  const [tourData, setTourData] = useState(null);
  const [flightsDisplay, setFlightsDisplay] = useState([]);
  const [departureShort, setDepartureShort] = useState("");
  const [returnShort, setReturnShort] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [visitedCountries, setVisitedCountries] = useState([]);

  const checkoutContextValue = useMemo(
    () => ({ ...tourCheckoutValue, visitedCountries }),
    [visitedCountries],
  );

  /** Передаём в store количество взрослых и детей из заявки для формы туристов. */
  useEffect(() => {
    if (!tourData) return;
    const adults = tourData.adults ?? 0;
    const children = tourData.children ?? tourData.childs ?? 0;
    setTourGuests(adults, children);
  }, [tourData, setTourGuests]);

  /** Загрузка заявки по orderId. Проверка доступа: только своя заявка (бэкенд вернёт 404 на чужую). */
  useEffect(() => {
    const id = orderId != null ? Number(orderId) : NaN;
    if (!Number.isFinite(id)) {
      navigate("/profile", { replace: true });
      return;
    }

    let cancelled = false;
    setVisitedCountries([]);
    (async () => {
      try {
        const order = await getTourOrder(id);
        if (cancelled) return;

        if (!ALLOWED_CHECKOUT_STATUSES.includes(order?.status)) {
          navigate(`/profile/checkout/${id}/final`, { replace: true });
          return;
        }

        const detail = order.detail || {};
        const hotel = detail.hotel || {};
        const vc = Array.isArray(order.visited_countries)
          ? [...order.visited_countries]
          : [];
        const hotelCountry =
          typeof hotel.country === "object" && hotel.country?.name
            ? hotel.country.name
            : typeof hotel.country === "string"
              ? hotel.country
              : null;
        if (hotelCountry) {
          const lc = String(hotelCountry).trim().toLowerCase();
          if (!vc.some((x) => String(x).trim().toLowerCase() === lc)) {
            vc.push(hotelCountry);
          }
        }
        setVisitedCountries(vc);

        const meal = detail.meal;
        const mealName = typeof meal === "string" ? meal : (meal?.russianName || meal?.name || "Без питания");

        setTourData({
          hotel,
          departure: detail.departure,
          date: detail.date,
          nights: detail.nights,
          adults: detail.adults,
          children: detail.childs,
          childs: detail.childs,
          meal: mealName,
          mealObj: meal,
          price: detail.price,
          fuelCharge: detail.fuel_charge,
          currency: detail.currency,
          roomType: detail.room_type,
          placement: detail.placement,
        });

        setPayment("request");
        if (order.payer) {
          setBuyerFromProfile(order.payer);
        }
        if (order.travelers?.length) {
          setTouristsFromOrder(order.travelers);
        }
        if (order.selected_services?.length) {
          setSelectedServices(order.selected_services);
        } else {
          setSelectedServices([]);
        }

        const flight = order.flight_item;
        if (flight?.backward?.length) {
          setFlightsDisplay(flight.backward.map(orderSegmentToDisplay));
          const df = flight.date_forward;
          const db = flight.date_backward;
          setDepartureShort(df ? formatDateToShort(String(df).slice(0, 10)) : formatDateToShort(detail.date) || "—");
          setReturnShort(db ? formatDateToShort(String(db).slice(0, 10)) : formatReturnFromDate(detail.date, detail.nights ?? 0) || "—");
        } else {
          setFlightsDisplay([]);
          setDepartureShort(formatDateToShort(detail.date) || "—");
          setReturnShort(formatReturnFromDate(detail.date, detail.nights ?? 0) || "—");
        }
      } catch (e) {
        if (cancelled) return;
        if (e?.status === 401 || e?.status === 403) {
          navigate(`/login?from=${encodeURIComponent(location.pathname)}`, { replace: true });
          return;
        }
        setFetchError(e?.message || "Заявка не найдена");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, navigate]);

  if (isLoading) {
    return (
      <CheckoutContext.Provider value={checkoutContextValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление тура</h1>
          <Layout>
            <Content>
              <Steps />
              {children}
              <Questions />
            </Content>
            <Aside>
              <Loader variant="inline" />
            </Aside>
          </Layout>
        </div>
      </CheckoutContext.Provider>
    );
  }

  /** На маршруте final не требуем tourData — данные подгружает сама страница Final. */
  if (location.pathname.endsWith("/final")) {
    return (
      <CheckoutContext.Provider value={checkoutContextValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление тура</h1>
          <Layout>
            <Content>
              <Steps />
              {children}
              <Questions />
            </Content>
            <Aside />
          </Layout>
        </div>
      </CheckoutContext.Provider>
    );
  }

  if (fetchError || !tourData) {
    return (
      <CheckoutContext.Provider value={checkoutContextValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление тура</h1>
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <p>{fetchError || "Заявка не найдена"}</p>
            <button type="button" onClick={() => navigate("/profile")}>
              В личный кабинет
            </button>
          </div>
        </div>
      </CheckoutContext.Provider>
    );
  }

  const nights = tourData?.nights ?? 0;
  const adults = tourData?.adults ?? 0;
  const meal = tourData?.meal || "Без питания";
  const price = tourData?.price ?? 0;
  const fuelCharge = tourData?.fuelCharge ?? 0;
  const currency = tourData?.currency || "RUB";
  const currencySymbol = currency === "RUB" ? "₽" : currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;
  const roomType = tourData?.roomType || "";
  const placement = tourData?.placement || "";
  const hotel = tourData?.hotel || {};
  const hotelName = hotel?.name || "Отель";
  const tourTitle = tourOrderDirectionLabel({
    departure: tourData?.departure,
    hotel: tourData?.hotel,
  });
  const roomTitle = [roomType || placement || "Номер", `${adults || 0} взрослых`].filter(Boolean).join(" / ");

  return (
    <CheckoutContext.Provider value={checkoutContextValue}>
      <div className="checkout container">
        <h1 className="profile__title">
          Оформление тура · {hotelName}
        </h1>
        <Layout>
          <Content>
            <Steps />
            {isMobile && (
              <Buy
                tourTitle={tourTitle}
                roomTitle={roomTitle}
                departureShort={departureShort}
                returnShort={returnShort}
                nights={nights}
                meal={meal}
                price={price}
                fuelCharge={fuelCharge}
                currencySymbol={currencySymbol}
                flights={flightsDisplay}
              />
            )}
            {children}
            <Questions />
          </Content>
          {!isMobile && <Aside>
            <Buy
              tourTitle={tourTitle}
              roomTitle={roomTitle}
              departureShort={departureShort}
              returnShort={returnShort}
              nights={nights}
              meal={meal}
              price={price}
              fuelCharge={fuelCharge}
              currencySymbol={currencySymbol}
              flights={flightsDisplay}
            />
          </Aside>}
        </Layout>
      </div>
    </CheckoutContext.Provider>
  );
};

export default Checkout;
