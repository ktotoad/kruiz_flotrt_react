/**
 * API оплаты заказов (эквайринг).
 * Базовый путь: /api/payment/
 */

import { getBaseUrl } from '@/shared/config/widgetConfig';
import {
  checkoutTokenQueryParam,
  getCheckoutAccessToken,
} from '@/shared/lib/checkoutTokenStorage';

const paymentOrigin = () => String(getBaseUrl() || '').replace(/\/$/, '');
const API_BASE = () => `${paymentOrigin()}/api/payment`;
const paymentCredentials = () => (paymentOrigin() ? 'omit' : 'include');

function getCsrfToken() {
  const name = 'csrftoken';
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

/**
 * Общая отправка запроса на создание оплаты.
 * Бэкенд /api/payment/create/ принимает ровно одно из: tour_order_id или cruise_order_id.
 *
 * @param {Object} body — { tour_order_id: number } или { cruise_order_id: number }
 * @returns {Promise<{ form_url: string, id: number, ... }>}
 */
async function createPaymentRequest(body) {
  const orderId = body.tour_order_id ?? body.cruise_order_id;
  const token = orderId != null ? getCheckoutAccessToken(orderId) : null;
  const payload = { ...body };
  if (token) {
    payload.checkout_token = token;
  }
  const res = await fetch(`${API_BASE()}/create/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: paymentCredentials(),
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404) {
    throw new Error(data.error || 'Заявка не найдена');
  }
  if (!res.ok) {
    throw new Error(data.error || 'Не удалось создать платёж');
  }

  if (!data.form_url) {
    throw new Error('Ссылка на оплату не получена');
  }

  return data;
}

/**
 * Создать оплату по заявке на тур. Сумма и return_url берутся на бэкенде из заказа.
 *
 * @param {number|string} tourOrderId — id заявки (TourOrder.pk)
 * @returns {Promise<{ form_url: string, id: number, ... }>}
 */
export const createPayment = async (tourOrderId) => {
  const id = Number(tourOrderId);
  if (!Number.isFinite(id)) {
    throw new Error('Неверный номер заявки');
  }
  return createPaymentRequest({ tour_order_id: id });
};

/**
 * Создать оплату по заявке на круиз. Тот же эндпоинт /api/payment/create/,
 * тело: { cruise_order_id: number }.
 *
 * @param {number|string} cruiseOrderId — id заявки (CruiseOrder.pk)
 * @returns {Promise<{ form_url: string, id: number, ... }>}
 */
export const createCruisePayment = async (cruiseOrderId) => {
  const id = Number(cruiseOrderId);
  if (!Number.isFinite(id)) {
    throw new Error('Неверный номер заявки');
  }
  return createPaymentRequest({ cruise_order_id: id });
};

/**
 * Проверить статус оплаты в шлюзе по id заказа.
 * Бэкенд находит последний платёж по заказу и обновляет статус. Ответ без тела (204).
 *
 * @param {number|string} tourOrderId — id заявки (TourOrder.pk)
 */
export const checkOrderPaymentStatus = async (tourOrderId) => {
  const id = Number(tourOrderId);
  if (!Number.isFinite(id)) return;

  const q = checkoutTokenQueryParam(id, 'token');

  const res = await fetch(`${API_BASE()}/order/${id}/check-status/${q}`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: paymentCredentials(),
  });

  if (res.status === 401 || res.status === 403) {
    throw new Error('Необходима авторизация');
  }
  if (res.ok || res.status === 204) return;
  const data = await res.json().catch(() => ({}));
  throw new Error(data.error || 'Не удалось проверить статус');
};

/**
 * Проверить статус оплаты в шлюзе по id платежа (для прямого вызова).
 * @param {number|string} paymentId — id записи Payment
 * @returns {Promise<Object>} обновлённый платёж
 */
export const checkPaymentStatus = async (paymentId) => {
  const id = Number(paymentId);
  if (!Number.isFinite(id)) {
    throw new Error('Неверный номер платежа');
  }

  const res = await fetch(`${API_BASE()}/${id}/status/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: paymentCredentials(),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    throw new Error(data.error || 'Платёж не найден');
  }

  return data;
};
