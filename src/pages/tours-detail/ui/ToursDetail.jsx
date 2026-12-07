import { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useMediaQuery } from "react-responsive";

import DetailHeader from "./DetailHeader/DetailHeader";
import DetailHeroGallerySlider from "@/shared/ui/DetailHeroGallerySlider";
import Room from "./Room/Room";
import About from "./About/About";
import Reviews from "@/entities/reviews";
import Services from "./Services/Services";
import Other from "./Other/Other";
import Buy from "./Buy/Buy";
import HotelAmenities from "./HotelAmenities/HotelAmenities";
import EntitiesMap from "@/shared/ui/entities-map/";
import { fetchTourDetail, fetchTourFlights } from "@/shared/api/tourvisorApi";
import { fetchHotelDetails } from "@/shared/api/tourvisorApi";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";

import "./ToursDetail.css";

let mockHotel = [
  {
    id: 1,
    name: "Valo Network",
    address: "ул. Салова, 61к5 · 6,7 км от центра",
    rating: 8,
    badgeRating: 3,
    reviews: 532,
    price: "12 600 ₽",
    nights: "за 4 ночи",
    coordinates: [55.7912, 49.1156], // Казань
    images: [
      "https://valohotelcity.ru/wp-content/uploads/2023/07/087A9110-1360x907.jpg",
      "https://s.101hotelscdn.ru/uploads/image/hotel_image/495081/5750443.jpg",
    ],
    tag: "recommended",
  },
];

const MONTHS_RU_SHORT = [
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек",
];

const formatShortRuDate = (iso) => {
  if (!iso) return "";
  const [yyyy, mm, dd] = String(iso).split("-");
  const m = Number(mm);
  const d = Number(dd);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return iso;
  const month = MONTHS_RU_SHORT[m - 1] || mm;
  return `${d} ${month}`;
};

const formatDateWithDay = (iso) => {
  if (!iso) return "";
  const [yyyy, mm, dd] = String(iso).split("-");
  const m = Number(mm);
  const d = Number(dd);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return iso;
  const date = new Date(yyyy, m - 1, d);
  const dayNames = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  const dayName = dayNames[date.getDay()];
  const month = MONTHS_RU_SHORT[m - 1] || mm;
  return `${d} ${month}, ${dayName}`;
};

/** DD.MM.YYYY → "d Мес". */
const formatDDMMYYYYShort = (str) => {
  if (!str || typeof str !== "string") return "";
  const parts = String(str).trim().split(".");
  if (parts.length !== 3) return "";
  const [dd, mm, yyyy] = parts.map(Number);
  if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yyyy))
    return "";
  const month = MONTHS_RU_SHORT[mm - 1];
  return month ? `${dd} ${month}` : "";
};

/** Любая дата (ISO YYYY-MM-DD или DD.MM.YYYY) → "d Мес". Единый формат для Вылет/Обратно в Buy. */
const formatDateToShort = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return "";
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes(".")) {
    const parts = s.split(".");
    if (parts.length !== 3) return "";
    [dd, mm, yyyy] = parts.map(Number);
  } else {
    const parts = s.split("-");
    if (parts.length !== 3) return "";
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1;
  }
  if (!Number.isFinite(yyyy) || !Number.isFinite(mm) || !Number.isFinite(dd))
    return "";
  const d = new Date(yyyy, mm, dd);
  if (Number.isNaN(d.getTime())) return "";
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return month ? `${d.getDate()} ${month}` : "";
};

/** Дата + nights → "d Мес". */
const formatReturnFromDate = (dateStr, nights) => {
  if (!dateStr || !Number.isFinite(nights) || nights < 0) return "";
  const s = String(dateStr).trim();
  let yyyy, mm, dd;
  if (s.includes(".")) {
    const parts = s.split(".");
    if (parts.length !== 3) return "";
    [dd, mm, yyyy] = parts.map(Number);
    mm = mm - 1; // 1–12 → 0–11
  } else {
    const parts = s.split("-");
    if (parts.length !== 3) return "";
    [yyyy, mm, dd] = parts.map(Number);
    mm -= 1;
  }
  if (!Number.isFinite(yyyy) || !Number.isFinite(mm) || !Number.isFinite(dd))
    return "";
  const d = new Date(yyyy, mm, dd);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + nights);
  const month = MONTHS_RU_SHORT[d.getMonth()];
  return month ? `${d.getDate()} ${month}` : "";
};

const fetchFlights = async (tourId) => {
  const data = await fetchTourFlights(tourId, "RUB");
  console.log("data --", data);
  const flights = Array.isArray(data?.flights) ? data.flights : [];
  const first = flights[0];
  const forward = Array.isArray(first?.forward) ? first.forward[0] : null;
  const backward = Array.isArray(first?.backward) ? first.backward[0] : null;
  const fuelCharge = first.fuelCharge || "";
  console.log("fuelCharge -- ", fuelCharge);
  return {
    id: tourId,
    forwardCompany: forward?.company?.name || null,
    forwardNumber: forward?.number || null,
    forwardLogo: forward?.company?.logo || forward?.company?.thumb || null,
    backwardCompany: backward?.company?.name || null,
    backwardNumber: backward?.number || null,
    backwardLogo: backward?.company?.logo || backward?.company?.thumb || null,
    fuelCharge: fuelCharge,
  };
};

const ToursDetail = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const { id } = useParams();
  const tourId = id ? Number(id) : null;
  const [tourData, setTourData] = useState(null);
  const [flightsData, setFlightsData] = useState(null);
  const [hotelDetails, setHotelDetails] = useState(null);
  const [hotelImages, setHotelImages] = useState([]);
  const [ticket, setTicket] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  //map
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [hoveredHotelId, setHoveredHotelId] = useState(null);
  const [selectedHotelId, setSelectedHotelId] = useState(null);


  useEffect(() => {
    console.log(tourData);
    tourData ? mockHotel = [{
    id: tourData?.id,
    name: tourData?.hotel?.name,
    address: tourData?.hotel?.subRegion?.name,
    rating: tourData?.hotel?.rating,
    badgeRating: tourData?.hotel?.rating,
    reviews: 0,
    price: `${tourData?.price + tourData?.fuelCharge} ₽`,
    nights: `за ${tourData?.nights} ночи`,
    coordinates: [tourData?.hotel?.common?.latitude, tourData?.hotel?.common?.longitude], 
    images: hotelImages.slice(0,3),
    tag: "recommended",
  }] : '';
  }, [tourData, hotelImages]);

  const handleHotelHover = (hotelId) => {
    setHoveredHotelId(hotelId);
  };

  const handleHotelClick = (hotel) => {
    setSelectedHotelId(hotel.id);
  };

  const hotelId = tourData?.hotel?.id || tourId; //айди отеля на нашей текущей реализации это айди карточки тура
  const isSaved = hotelId && isFavorite(hotelId); // проверяем по hotelId

  const { mutate: saveWithFlights, isPending } = useMutation({
    mutationFn: fetchFlights,
    onSuccess: (ticket) => {
      console.log("ticket --", ticket);
      const ticketFullified = {
        tourId: id,
        operatorLogo: "/assets/img/tours/pegastouristik_logo.png",
        operatorName: "Pegas Touristik",
        outboundFlight: {
          label: "Вылет · Чартер",
          airlineLogo: "/assets/img/tours/airline-placeholder.svg",
          airlineName: "Авиарейс",
          code: "Antalya (Kazan) promo price 2S",
        },
        returnFlight: {
          label: "Обратно · Чартер",
          airlineLogo: "/assets/img/tours/airline-placeholder.svg",
          airlineName: "Авиарейс",
          code: "",
        },
        nights: `${tourData?.nights} ночей`,
        date: "4 Мар",
        meal: "Номер",
        roomName: "standard",
        placement: "DBL",
        adults: tourData?.adults || 2,
        childs: tourData?.childs || 0,
        flightNights: tourData?.flightNights || 0,
        fuelCharge: ticket.fuelCharge?.value || 100,
        hotelPlace: tourData?.hotelPlace,
        flightPlace: tourData?.flightPlace,
        isPromo: true,
        price: tourData?.price,
        currency: tourData?.currency,
      };
      const tourToSave = {
        id: hotelId,
        title: tourData.hotel?.name || tourData.name || "Без названия",
        hotelName: tourData.hotel?.name || tourData.name || "Без названия",
        location: tourData.hotel?.subRegion?.name || "",
        distanceToSea: tourData.hotel?.common?.seaDistance
          ? `${tourData.hotel.common.seaDistance} м до моря`
          : "",
        rating: tourData.hotel?.rating || 0,
        likeRating: tourData.hotel?.rating || 0,
        reviewsCount: 0,
        description: tourData.hotelDescription || "",
        images:
          tourData.hotel?.images ||
          (tourData.picture ? [tourData.picture] : []),
        price: tourData.price || 0,
        tickets: [ticketFullified],
      };
      toggleFavorite(tourToSave);
    },
    onError: (err) => console.error("Ошибка:", err),
  });

  const handleSave = () => {
    saveWithFlights(tourId);
  };

  useEffect(() => {
    if (!tourId || !Number.isFinite(tourId)) {
      setError("Неверный ID тура");
      setIsLoading(false);
      return;
    }

    const loadTourData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Загружаем данные тура и перелётов параллельно
        const [tour, flights] = await Promise.all([
          fetchTourDetail(tourId, "RUB"),
          fetchTourFlights(tourId, "RUB").catch((e) => {
            console.error("Ошибка загрузки перелётов:", e);
            return null; // Перелёты не критичны, продолжаем без них
          }),
        ]);
        setTourData(tour);
        setFlightsData(flights);

        // Загружаем фотографии отеля, если есть hotel.id
        if (tour?.hotel?.id) {
          try {
            const raw = await fetchHotelDetails(tour.hotel.id);
            console.log("raw: ", raw);
            const details = Array.isArray(raw) ? raw[0] : raw;
            setHotelDetails(details ?? null);

            const images = details?.images || [];
            setHotelImages(Array.isArray(images) ? images.filter(Boolean) : []);
          } catch (e) {
            console.error("Ошибка загрузки фотографий отеля:", e);
            // Используем picture из тура как fallback
            if (tour?.picture) {
              setHotelImages([tour.picture]);
            }
          }
        } else if (tour?.picture) {
          setHotelImages([tour.picture]);
        }
      } catch (e) {
        setError(e?.message || "Ошибка загрузки данных тура");
        console.error("Ошибка загрузки тура:", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadTourData();

    console.log("tourData -- ", tourData);
  }, [tourId]);

  if (isLoading) {
    return (
      <div
        className="loading"
        style={{ padding: "60px 20px", textAlign: "center" }}
      >
        <p className="loader"></p>
      </div>
    );
  }

  if (error || !tourData) {
    return (
      <main id="page" className="page page-tour">
        <div
          className="container"
          style={{
            padding: "60px 20px",
            textAlign: "center",
            fontSize: "24px",
            fontWeight: "500",
          }}
        >
          <p>{"Не удалось загрузить информацию по выбранному туру."}</p>
        </div>
      </main>
    );
  }
  // Подготовка данных для компонентов
  const hotel = tourData?.hotel || {};
  const hotelName = hotel?.name || "Отель";
  const hotelRating = hotel?.rating || 0;
  const hotelCategory = hotel?.category || 0;
  const region = hotel?.region?.name || "";
  const subRegion = hotel?.subRegion?.name || "";
  const country = hotel?.country?.name || "";
  const location = [subRegion, region, country].filter(Boolean).join(", ");
  const seaDistance = hotel?.common?.seaDistance
    ? `${hotel.common.seaDistance} м до моря`
    : "";

  const departure = tourData?.departure?.name || "";
  const date = tourData?.date || "";
  const nights = tourData?.nights || 0;
  const adults = tourData?.adults || 0;
  const childs = tourData?.childs || 0;
  const meal =
    tourData?.meal?.russianName || tourData?.meal?.name || "Без питания";
  const price = tourData?.price || 0;
  const fuelCharge = tourData?.fuelCharge || 0;
  const currency = tourData?.currency || "RUB";
  const currencySymbol =
    currency === "RUB"
      ? "₽"
      : currency === "EUR"
        ? "€"
        : currency === "USD"
          ? "$"
          : currency;

  const roomType = tourData?.roomType || "";
  const placement = tourData?.placement || "";
  const hotelDescription = tourData?.hotelDescription || "";

  // Форматирование дат
  const formattedDate = formatShortRuDate(date);
  const formattedDateWithDay = formatDateWithDay(date);

  // Вылет и Обратно для Buy — один формат "d Мес". Источник: перелёты (dateForward/dateBackward) или тур.
  const flightsList = Array.isArray(flightsData)
    ? flightsData
    : flightsData?.flights;
  const defaultFlights = flightsList?.length
    ? flightsList.find((f) => f.isDefault === true) || flightsList[0]
    : null;
  const departureShort = defaultFlights?.dateForward
    ? formatDDMMYYYYShort(defaultFlights.dateForward)
    : formatDateToShort(date);
  const returnShort = defaultFlights?.dateBackward
    ? formatDDMMYYYYShort(defaultFlights.dateBackward)
    : formatReturnFromDate(date, nights);

  // Подготовка изображений для галереи
  const hotelImagesSlices = hotelImages.reduce((acc, _, i, arr) => {
    if (i % 3 === 0) {
      const chunk = arr.slice(i, i + 3);
      const padded =
        chunk.length === 3
          ? chunk
          : [...chunk, ...Array(3 - chunk.length).fill(arr[arr.length - 1])];

      acc.push({
        main: padded[0],
        thumb1: padded[1],
        thumb2: padded[2],
      });
    }
    return acc;
  }, []);

  const galleryImages =
    hotelImages.length > 0
      ? hotelImagesSlices
      : tourData?.picture
        ? [
            {
              main: tourData.picture,
              thumb1: tourData.picture,
              thumb2: tourData.picture,
            },
          ]
        : [];

  return (
    <main id="page" className="page page-tour">
      <div className="gap-8 mb-32 hotel-header container">
        <DetailHeader
          title={`Тур · ${hotelName}`}
          rating={hotelRating}
          ratingCount={0}
          address={location}
          distanceToSea={seaDistance}
          onSaveToggle={handleSave}
          isSaved={isSaved}
        />
      </div>
      <div className="tour__wrapper container">
        <section className="tour ">
          <DetailHeroGallerySlider images={galleryImages} />
          {isMobile && (
            <Buy
              tourId={tourId}
              country={country}
              departure={departure}
              adults={adults}
              date={departureShort}
              dateWithDay={formattedDateWithDay}
              dateIso={date}
              nights={nights}
              meal={meal}
              price={price}
              fuelCharge={fuelCharge}
              currency={currency}
              currencySymbol={currencySymbol}
              returnDate={returnShort}
            />
          )}
          <Room
            roomType={roomType}
            placement={placement}
            hotelImages={hotelImages}
            tourData={tourData}
            flightsData={flightsData}
            hotelData={hotelDetails}
          />
          <About
            description={hotelDescription}
            hotel={hotel}
            hotelDetails={hotelDetails}
          />
          {false && <Reviews />}
          {false && <Services />}
        </section>
        <aside className="details">
          {!isMobile && (
            <Buy
              tourId={tourId}
              country={country}
              departure={departure}
              adults={adults}
              date={departureShort}
              dateWithDay={formattedDateWithDay}
              dateIso={date}
              nights={nights}
              meal={meal}
              price={price}
              fuelCharge={fuelCharge}
              currency={currency}
              currencySymbol={currencySymbol}
              returnDate={returnShort}
            />
          )}
          <div className="hotel-map-card relative w-full h-[362px] rounded-[40px] overflow-hidden">
            <div
              className="hotel-map-card__image absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage:
                  "url(/assets/img/other/hotel-location-map.png)",
              }}
            />
            <div className="hotel-map-card__button-wrapper absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => setIsMapOpen(true)}
                className="hotel-map-card__button w-[180px] h-[78px] flex items-center justify-center px-4 py-3 rounded-[22px] bg-white shadow-[0_4px_34px_rgba(33,42,51,0.2)] text-[#212A33] font-medium text-[16px] leading-[120%] transition-all duration-200 ease-out hover:shadow-[0_6px_40px_rgba(33,42,51,0.25)] active:translate-y-[2px] active:shadow-[0_2px_20px_rgba(33,42,51,0.15)]"
              >
                Отель на карте
              </button>
            </div>
          </div>
          <HotelAmenities hotelDetails={hotelDetails} />
        </aside>
      </div>
      <EntitiesMap
        hotels={mockHotel}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        hoveredHotelId={hoveredHotelId}
        onHotelHover={handleHotelHover}
        onHotelClick={handleHotelClick}
      />
      <Other />
    </main>
  );
};

export default ToursDetail;
