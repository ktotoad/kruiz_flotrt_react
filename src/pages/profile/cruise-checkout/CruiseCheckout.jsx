import React, { useEffect, useLayoutEffect } from "react";
import { Outlet, useNavigate, useParams, useLocation, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import Layout from "../ui/Layout/Layout";
import Content from "../ui/Content/Content";
import Aside from "../ui/Aside/Aside";
import Steps from "../ui/Steps/Steps";
import Questions from "../ui/Questions";

import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { getCruiseOrder } from "@/shared/api/orderApi";
import { setCheckoutAccessToken } from "@/shared/lib/checkoutTokenStorage";
import CheckoutContext, { cruiseCheckoutValue } from "@/pages/profile/model/CheckoutContext";

import CruiseBuyBackAndForth from "@/entities/cruise-buy/ui/BackAndForth/BackAndForth";
import CruiseBuyCabin from "@/entities/cruise-buy/ui/Cabin/Cabin";
import CruiseBuyPriceInfo from "@/entities/cruise-buy/ui/PriceInfo/PriceInfo";
import cruiseBuyStyles from "@/entities/cruise-buy/ui/Buy.module.css";

const ALLOWED_CHECKOUT_STATUSES = ["draft", "request", "unpayed"];

/**
 * Восстанавливает объекты в формате, ожидаемом cruise-buy компонентами,
 * из нормализованного API-ответа.
 */
function apiToCruiseBuyData(order) {
  const detail = order.detail || {};
  const ship = order.ship || {};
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

  const shipObj = {
    id: ship.ship_id,
    name: ship.name,
    stars: ship.stars,
    type: ship.ship_type,
    typeName: ship.type_name,
    operatorName: ship.operator_name,
    descriptionBig: ship.description,
    photo: ship.photo_url,
    scheme: ship.scheme_url,
  };

  const adultCount = sel.adult_count || 1;

  return { cruise, cabin, cabinPrice, ship: shipObj, adultCount };
}

const CruiseCheckout = () => {
  const { setCurrentStep, setTourGuests, setPayment, setBuyerFromProfile, setTouristsFromOrder, setSelectedServices, clearErrors } = useProfileStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { orderId } = useParams();

  const numericId = orderId != null ? Number(orderId) : NaN;
  const isValidId = Number.isFinite(numericId);
  const urlToken = searchParams.get("token");

  useLayoutEffect(() => {
    if (isValidId && urlToken) {
      setCheckoutAccessToken(numericId, urlToken);
    }
  }, [isValidId, numericId, urlToken]);

  const {
    data: orderData,
    isLoading,
    error: fetchError,
  } = useQuery({
    queryKey: ["cruiseOrder", numericId],
    queryFn: () => getCruiseOrder(numericId),
    enabled: isValidId,
    staleTime: 0,
    retry: false,
  });

  useEffect(() => {
    if (!isValidId) {
      navigate("/profile", { replace: true });
    }
  }, [isValidId, navigate]);

  useEffect(() => {
    if (fetchError?.status === 401 || fetchError?.status === 403) {
      navigate(`/login?from=${encodeURIComponent(location.pathname)}`, { replace: true });
    }
  }, [fetchError, navigate, location.pathname]);

  useEffect(() => {
    if (!orderData) return;

    if (!ALLOWED_CHECKOUT_STATUSES.includes(orderData.status)) {
      navigate(`/profile/cruise-checkout/${numericId}/final`, { replace: true });
      return;
    }

    setCurrentStep(1);
    clearErrors();

    const adultCount = orderData.selected_cabin?.adult_count || 1;
    setTourGuests(adultCount, 0);
    setPayment(orderData.payment_type === "request" ? "request" : "online");
    if (orderData.payer) setBuyerFromProfile(orderData.payer);
    if (orderData.travelers?.length) setTouristsFromOrder(orderData.travelers);
    if (orderData.selected_services?.length) {
      setSelectedServices(orderData.selected_services);
    } else {
      setSelectedServices([]);
    }
  }, [orderData]);

  if (isLoading) {
    return (
      <CheckoutContext.Provider value={cruiseCheckoutValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление круиза</h1>
          <Layout>
            <Content>
              <Steps />
              <Outlet />
              <Questions />
            </Content>
            <Aside>
              <div style={{ padding: "20px", textAlign: "center" }}>Загрузка…</div>
            </Aside>
          </Layout>
        </div>
      </CheckoutContext.Provider>
    );
  }

  if (location.pathname.endsWith("/final")) {
    return (
      <CheckoutContext.Provider value={cruiseCheckoutValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление круиза</h1>
          <Layout>
            <Content>
              <Steps />
              <Outlet />
              <Questions />
            </Content>
            <Aside />
          </Layout>
        </div>
      </CheckoutContext.Provider>
    );
  }

  if (fetchError || !orderData) {
    return (
      <CheckoutContext.Provider value={cruiseCheckoutValue}>
        <div className="checkout container">
          <h1 className="profile__title">Оформление круиза</h1>
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <p>{fetchError?.message || "Заявка не найдена"}</p>
            <button type="button" onClick={() => navigate("/profile")}>
              В личный кабинет
            </button>
          </div>
        </div>
      </CheckoutContext.Provider>
    );
  }

  const { cruise, cabin, cabinPrice, ship, adultCount } = apiToCruiseBuyData(orderData);
  const pageTitle = `Оформление круиза · ${cruise.beautifulName || cruise.routeShort || cruise.name || ""}`;

  return (
    <CheckoutContext.Provider value={cruiseCheckoutValue}>
      <div className="checkout container">
        <h1 className="profile__title">{pageTitle}</h1>
        <Layout>
          <Content>
            <Steps />
            <Outlet />
            <Questions />
          </Content>
          <Aside>
            <div className={cruiseBuyStyles.buy}>
              <h4 className={cruiseBuyStyles.buy__title}>
                Речной круиз · {cruise.beautifulName || cruise.routeShort || cruise.name || "—"}
              </h4>
              <CruiseBuyBackAndForth props={cruise} />
              {cabin?.cabin_type_id && (
                <CruiseBuyCabin cabin={cabin} cabinPrice={cabinPrice} ship={ship} />
              )}
              <CruiseBuyPriceInfo price={cabinPrice} adultCount={adultCount} />
            </div>
          </Aside>
        </Layout>
      </div>
    </CheckoutContext.Provider>
  );
};

export default CruiseCheckout;
