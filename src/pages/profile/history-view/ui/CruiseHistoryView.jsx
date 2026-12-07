import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCruiseOrder } from "@/shared/api/orderApi";

import Layout from "../../ui/Layout/Layout";
import Content from "../../ui/Content/Content";
import Aside from "../../ui/Aside/Aside";
import Button from "../../ui/Button/Button";
import Tourist from "./Tourist/Tourist";
import Buyer from "./Buyer/Buyer";
import { DateIcon, ContactsIcon, CancelIcon } from "../../ui/icons";

import CruiseBuyBackAndForth from "@/entities/cruise-buy/ui/BackAndForth/BackAndForth";
import CruiseBuyCabin from "@/entities/cruise-buy/ui/Cabin/Cabin";
import CruiseBuyTourists from "@/entities/cruise-buy/ui/Tourists/Tourists";
import CruiseBuyPriceInfo from "@/entities/cruise-buy/ui/PriceInfo/PriceInfo";
import cruiseBuyStyles from "@/entities/cruise-buy/ui/Buy.module.css";

import Excursion from "@/pages/cruises-detail/ui/Excursion/Excursion";
import Services from "@/pages/cruises-detail/ui/Services/Services";
import About from "@/pages/cruises-detail/ui/About/About";

import historyStyles from "./HistoryView.module.css";

/**
 * Преобразует API-ответ заявки в формат, ожидаемый cruise-buy компонентами.
 */
function apiToCruiseBuyData(order) {
  const detail = order.detail || {};
  const shipRaw = order.ship || {};
  const sel = order.selected_cabin || {};

  const cruise = {
    id: order.cruise_id,
    beautifulName: detail.beautiful_name,
    name: detail.name,
    routeShort: detail.route_short,
    dateStart: detail.date_start,
    dateEnd: detail.date_end,
    days: detail.days,
    nights: detail.nights,
    cabinCapacity: { free: detail.free_cabins },
  };

  const cabin = {
    name: sel.cabin_name,
    type_id: sel.cabin_type_id,
    deck_name: sel.deck_name,
    deck_id: sel.deck_id,
    main_places: sel.main_places,
    additional_places: sel.additional_places,
  };

  const cabinPrice = {
    name: sel.cabin_type_name,
    description: sel.cabin_type_description,
    position: sel.cabin_type_position,
    prices: {
      main_bottom: {
        default: sel.price_default,
        adult: sel.price_adult,
      },
    },
    services: (sel.services || []).map((s) => ({
      id: s.service_id,
      name: s.name,
      icon: s.icon,
      description: s.description,
      priority: s.priority,
    })),
  };

  const ship = {
    id: shipRaw.ship_id,
    name: shipRaw.name,
    stars: shipRaw.stars,
    type: shipRaw.ship_type,
    typeName: shipRaw.type_name,
    operatorName: shipRaw.operator_name,
    descriptionBig: shipRaw.description,
    photo: shipRaw.photo_url,
    scheme: shipRaw.scheme_url,
  };

  const adultCount = sel.adult_count || 1;


  return { cruise, cabin, cabinPrice, ship, adultCount };
}

const CruiseHistoryView = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const numericId = orderId != null ? Number(orderId) : NaN;
  const isValidId = Number.isFinite(numericId);

  const {
    data: order,
    isLoading,
    error: fetchError,
  } = useQuery({
    queryKey: ["cruiseOrder", numericId],
    queryFn: () => getCruiseOrder(numericId),
    enabled: isValidId,
    staleTime: 0,
    retry: false,
  });

  if (!isValidId) {
    return (
      <div className="personal container">
        <h1 className="profile__title">Круиз не найден</h1>
        <Layout>
          <Content />
          <Aside />
        </Layout>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="personal container">
        <h1 className="profile__title">Круиз</h1>
        <Layout>
          <Content>
            <div style={{ padding: "20px", textAlign: "center" }}>Загрузка…</div>
          </Content>
          <Aside />
        </Layout>
      </div>
    );
  }

  if (fetchError || !order) {
    const isAuth = fetchError?.status === 401 || fetchError?.status === 403;
    if (isAuth) {
      navigate(`/login?from=${encodeURIComponent(window.location.pathname)}`, { replace: true });
      return null;
    }
    return (
      <div className="personal container">
        <h1 className="profile__title">Круиз не найден</h1>
        <Layout>
          <Content>
            <div style={{ padding: "60px 20px", textAlign: "center" }}>
              <p>{fetchError?.message || "Заявка не найдена"}</p>
              <button type="button" onClick={() => navigate("/profile/history")}>
                К истории бронирований
              </button>
            </div>
          </Content>
          <Aside />
        </Layout>
      </div>
    );
  }

  const { cruise, cabin, cabinPrice, ship, adultCount } = apiToCruiseBuyData(order);

  const images = order.images || [];
  const timetable = order.timetable_stops || [];
  const include = order.detail?.include || "";
  const shipDescription = order.ship?.description || "";
  const travelers = order.travelers || [];
  const payer = order.payer;

  const buyerData = payer
    ? { profile: payer, phone: payer.phone || "" }
    : null;

  const pageTitle = `Круиз · ${cruise.beautifulName || cruise.routeShort || cruise.name || "—"}`;
  const shipName = ship.name || order.detail?.ship_name || "—";

  const aboutImages = images.length > 0
    ? images.reduce((acc, img, i) => {
        const groupIdx = Math.floor(i / 3);
        if (!acc[groupIdx]) acc[groupIdx] = {};
        if (i % 3 === 0) acc[groupIdx].main = img;
        else if (i % 3 === 1) acc[groupIdx].thumb1 = img;
        else acc[groupIdx].thumb2 = img;
        return acc;
      }, [])
    : [];

  const cruiseForExcursion = timetable.length > 0
    ? { ...cruise, timetable }
    : cruise;
  
    console.log(cruise);
    console.log(cabin);
    console.log(cabinPrice);
    console.log(ship);
    console.log(adultCount);
  return (
    <div className="personal container">
      <h1 className="profile__title">{pageTitle}</h1>
      <Layout>
        <Content>
          <div className={historyStyles.final}>
            <div className={historyStyles.success}>
              <div className={historyStyles.success__wrapper}>
                <article className={historyStyles.succes__plate}>
                  Круиз · {shipName}
                </article>
              </div>
              <div className={historyStyles.success__buttons}>
                <Button>Скачать подтверждение бронирования</Button>
                <Button className={historyStyles.button__print}>Распечатать</Button>
              </div>
            </div>
            <div className={historyStyles.booking}>
              <h2 className={historyStyles.booking__title}>
                Управление бронированием
              </h2>
              <p className={historyStyles.booking__desc}>
                Если это не противоречит условиям вашего тарифа, вы можете
                изменить:
              </p>
              <ul className={historyStyles.booking__list}>
                <li className={historyStyles.booking__item}>
                  <DateIcon className={historyStyles.booking__icon} />
                  <span className={historyStyles.booking__itemName}>
                    Изменить даты
                  </span>
                </li>
                <li className={historyStyles.booking__item}>
                  <ContactsIcon className={historyStyles.booking__icon} />
                  <span className={historyStyles.booking__itemName}>
                    Изменить контакты
                  </span>
                </li>
                <li className={historyStyles.booking__item}>
                  <CancelIcon className={historyStyles.booking__icon} />
                  <span className={historyStyles.booking__itemName}>
                    Отменить бронирование
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className={historyStyles.person}>
            <h3 className={historyStyles.person__title}>Данные туристов</h3>
            <Tourist travelers={travelers} />
          </div>

          {buyerData && (
            <div className={historyStyles.person}>
              <h3 className={historyStyles.person__title}>Покупатель</h3>
              <Buyer buyer={buyerData} />
            </div>
          )}

          {cruiseForExcursion?.timetable?.length > 0 && (
            <Excursion cruise={cruiseForExcursion} />
          )}

          {include && <Services includes={include} />}

          {(aboutImages.length > 0 || shipDescription) && (
            <About images={aboutImages} description={shipDescription} />
          )}
        </Content>
        <Aside>
          <div className={cruiseBuyStyles.buy}>
            <h4 className={cruiseBuyStyles.buy__title}>
              Речной круиз · {cruise.beautifulName || cruise.routeShort || cruise.name || "—"}
            </h4>
            <CruiseBuyBackAndForth props={cruise} />
            {/* {cabin?.type_id && (
              <CruiseBuyCabin cabin={cabin} cabinPrice={cabinPrice} ship={ship} />
            )}
            {cabinPrice && <CruiseBuyTourists price={cabinPrice} />} */}
            <CruiseBuyPriceInfo price={cabinPrice} adultCount={adultCount} />
          </div>
        </Aside>
      </Layout>
    </div>
  );
};

export default CruiseHistoryView;
