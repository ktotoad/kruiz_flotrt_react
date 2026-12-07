/**
 * Доп. услуги на шаге checkout (Services).
 * Данные загружаются с API /api/order/checkout-services/.
 * priceNumber — число для расчёта суммы в блоке стоимости (Buy).
 * price — строка для отображения в кнопках и списках.
 */

import { useState, useEffect } from "react";
import { getCheckoutServices } from "@/shared/api/orderApi";

/** Формат одного элемента: { id, title, subtitle, list, desc, price, priceNumber, img } */
const DEFAULT_SERVICES = [];

/**
 * Хук: загружает список услуг с бэкенда и возвращает его в формате для UI.
 * @returns {{ services: Array, isLoading: boolean, error: string|null }}
 */
export function useCheckoutServices() {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    getCheckoutServices()
      .then((data) => {
        if (!cancelled) {
          setServices(Array.isArray(data) ? data : DEFAULT_SERVICES);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e?.message || "Не удалось загрузить услуги");
          setServices(DEFAULT_SERVICES);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return { services, isLoading, error };
}

/**
 * @deprecated Используйте useCheckoutServices(). Услуги теперь приходят с API.
 * Оставлено для совместимости — пустой массив до загрузки.
 */
export const CHECKOUT_SERVICES = DEFAULT_SERVICES;
