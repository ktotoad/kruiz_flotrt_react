import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import styled from "./Final.module.css";

import Button from "../Button/Button";
import { DateIcon, RoomIcon, ContactsIcon, CancelIcon } from "../icons";
import { checkOrderPaymentStatus } from "@/shared/api/paymentApi";
import { getCruiseOrder, getTourOrder } from "@/shared/api/orderApi";

/** Форматирование номера брони: пробел каждые 3 цифры (например 402435 → "402 435"). */
function formatBookingNumber(id) {
  if (id == null || id === "") return "";
  const s = String(id).replace(/\D/g, "");
  return s.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1 ");
}

/** Логотип туроператора по имени (как в TourCard). */
function operatorLogoByName(name) {
  const n = String(name || "").toLowerCase();
  if (n.includes("pegas")) return "/assets/img/tours/pegastouristik_logo.png";
  if (n.includes("coral")) return "/assets/img/tours/coraltravel_logo.svg";
  if (n.includes("funsun") || n.includes("fun") || n.includes("sun"))
    return "/assets/img/tours/funsun_logo.svg";
  return "/assets/img/tours/coraltravel_logo.svg";
}

const DEFAULT_OPERATOR_LOGO = "/assets/img/tours/funsun_logo.svg";

const Final = () => {
  const { orderId } = useParams();
  const { pathname } = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isCruiseCheckout = useMemo(() => {
    // Final используется в двух потоках:
    // - /profile/checkout/:orderId/final (туры)
    // - /profile/cruise-checkout/:orderId/final (круизы)
    return String(pathname || "").includes("/profile/cruise-checkout/");
  }, [pathname]);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        await checkOrderPaymentStatus(orderId);
        if (cancelled) return;
        const data = isCruiseCheckout ? await getCruiseOrder(orderId) : await getTourOrder(orderId);
        if (cancelled) return;
        setOrder(data);
      } catch (e) {
        if (!cancelled) setError(e?.message || "Не удалось загрузить заказ");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [orderId, isCruiseCheckout]);

  if (loading) {
    return (
      <div className={styled.final}>
        <div className={styled.success}>
          <p className={styled.success__desc}>Загрузка данных бронирования…</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={styled.final}>
        <div className={styled.success}>
          <h2 className={styled.success__title}>Ошибка</h2>
          <p className={styled.success__desc}>
            {error || "Заказ не найден или не указан номер бронирования."}
          </p>
        </div>
      </div>
    );
  }

  const detail = order.detail;
  const operatorName =
    (detail && detail.operator_name && String(detail.operator_name).trim()) || "Ваш туроператор";
  const operatorLogo =
    (detail && (detail.operator?.logo || detail.operator?.url)) ||
    operatorLogoByName(detail?.operator_name) ||
    DEFAULT_OPERATOR_LOGO;

  return (
    <div className={styled.final}>
      <div className={styled.success}>
        <h2 className={styled.success__title}>
          Ваше бронирование подтверждено!
        </h2>
        <div className={styled.success__wrapper}>
          <article className={styled.succes__plate}>
            Номер брони #{formatBookingNumber(order.id)}
          </article>
          {!isCruiseCheckout && (
            <div className={styled.tourOperator}>
              <div className={styled.tourOperator__icon}>
                <img
                  className={styled.tourOperator__image}
                  src={operatorLogo}
                  alt="Логотип туроператора"
                />
              </div>
              <div className={styled.tourOperator__info}>
                <span className={styled.tourOperator__name}>Ваш туроператор</span>
                <h5 className={styled.tourOperator__title}>{operatorName}</h5>
              </div>
            </div>
          )}
        </div>
        <p className={styled.success__desc}>
          Ожидайте звонка от нашего менеджера. Он свяжется с вами в ближайшее
          время, чтобы подтвердить все детали вашего путешествия.
        </p>
        <div className={styled.success__buttons}>
          <Button>Скачать подтверждение бронирования</Button>
          <Button className={styled.button__print}>Распечатать</Button>
        </div>
      </div>
      <div className={styled.booking}>
        <h2 className={styled.booking__title}>Управление бронированием</h2>
        <p className={styled.booking__desc}>Если это не противоречит условиям вашего тарифа, вы можете изменить:</p>
        <ul className={styled.booking__list}>
            <li className={styled.booking__item}>
                <DateIcon className={styled.booking__icon}/>
                <span className={styled.booking__itemName}>Изменить даты</span>
            </li>
            <li className={styled.booking__item}>
                <RoomIcon className={styled.booking__icon}/>
                <span className={styled.booking__itemName}>Изменить номер</span>
            </li>
            <li className={styled.booking__item}>
                <ContactsIcon className={styled.booking__icon}/>
                <span className={styled.booking__itemName}>Изменить контакты</span>
            </li>
            <li className={styled.booking__item}>
                <CancelIcon className={styled.booking__icon}/>
                <span className={styled.booking__itemName}>Отменить бронирование</span>
            </li>
        </ul>
      </div>
    </div>
  );
};

export default Final;
