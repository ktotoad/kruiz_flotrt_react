"use client";

// src/widgets/profile/ui/Payment.jsx
import React, { useState, useEffect } from "react";
import Button from "../../Button/Button";
import styled from "./Payment.module.css";

import {
  CardOnline,
  SberPay,
  SBP,
  TPay,
  Proportions,
  YandexSplit,
} from "./icons";

import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { useParams, useNavigate } from '@/shared/lib/router';
import { createPayment, createCruisePayment } from "@/shared/api/paymentApi";
import { useCheckoutContext } from "@/pages/profile/model/CheckoutContext";
import SuccessfulPayment from "../../SuccessfulPayment/SuccessfulPayment";
import Agreement from "@/shared/ui/agreement";

const ALLOWED_CHECKOUT_STATUSES = ["draft", "request", "unpayed"];

const PAYMENT_METHODS = [
  {
    id: "card-online",
    title: "Онлайн оплата картой",
    subtitle: "Visa, Mastercard, МИР",
    icon: <CardOnline />,
  },
  {
    id: "sberpay",
    title: "Онлайн SberPay",
    subtitle: "Через приложение банка Сбер",
    icon: <SberPay />,
  },
  {
    id: "t-pay",
    title: "Онлайн T-Pay",
    subtitle: "Через приложение банка Т-банк",
    icon: <TPay />,
  },
  {
    id: "sbp",
    title: "Онлайн через СПБ",
    subtitle: "По QR-коду через приложение банка",
    icon: <SBP />,
  },
  {
    id: "proportions",
    title: "Долями по 11 940 ₽",
    subtitle: "Стоимость делится на 4 равных платежа",
    icon: <Proportions />,
  },
  {
    id: "yandex-split",
    title: "Яндекс Сплит по 11 940 ₽",
    subtitle: "Стоимость делится на 4 равных платежа",
    icon: <YandexSplit />,
  },
];

const Payment = () => {
  const { payment } = useProfileStore();
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { getOrder, basePath, orderType } = useCheckoutContext();
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const id = orderId != null ? Number(orderId) : NaN;
    if (!Number.isFinite(id)) return;
    let cancelled = false;
    getOrder(id)
      .then((order) => {
        if (cancelled) return;
        if (!ALLOWED_CHECKOUT_STATUSES.includes(order?.status)) {
          navigate(`${basePath}/${id}/final`, { replace: true });
        }
      })
      .catch(() => { });
    return () => { cancelled = true; };
  }, [orderId, navigate, getOrder, basePath]);

  const handleMethodChange = (id) => {
    setSelectedMethod(id);
    setError(null);
  };

  const handleNext = async () => {
    setLoading(true);
    setError(null);
    try {
      const createPay = orderType === "cruise" ? createCruisePayment : createPayment;
      const data = await createPay(orderId);
      if (data.form_url) {
        window.location.href = data.form_url;
        return;
      }
    } catch (e) {
      setError(e.message || "Не удалось перейти к оплате");
    } finally {
      setLoading(false);
    }
  };

  const isSelected = (id) => selectedMethod === id;
  if (payment === "request") {
    return (
      <>
        <SuccessfulPayment />
      </>
    );
  }

  return (
    <div className={styled.payment}>
      <h2 className={styled.payment__title}>Варианты оплаты</h2>

      <ul className={styled.payment__methods}>
        {PAYMENT_METHODS.map((method) => (
          <li key={method.id} className={`${styled.payment__method} ${isSelected(method.id) ? styled.active : ''}`}>
            <label className={styled.checkbox} htmlFor={method.id}>
              <div className={styled.checkbox__wrapper}>
                <div className={styled.checkbox__icon}>{method.icon}</div>
                <div className={styled.checkbox__info}>
                  <h3 className={styled.checkbox__title}>{method.title}</h3>
                  <p className={styled.checkbox__text}>{method.subtitle}</p>
                </div>
              </div>

              <input
                className={styled.checkbox__input}
                id={method.id}
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={isSelected(method.id)}
                onChange={() => handleMethodChange(method.id)}
              />
            </label>
          </li>
        ))}
      </ul>

      {error && (
        <p className={styled.payment__error} role="alert">
          {error}
        </p>
      )}

      <Button
        disabled={!selectedMethod || loading}
        onClick={handleNext}
      >
        {loading ? "Переход к оплате…" : "Оплатить бронирование"}
      </Button>
      <Agreement />
    </div>
  );
};

export default Payment;
