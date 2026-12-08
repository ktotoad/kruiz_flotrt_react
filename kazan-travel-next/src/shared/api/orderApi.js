/**
 * API заявок на туры.
 * Базовый путь: /api/order/
 */

import { getBaseUrl } from '@/shared/config/widgetConfig';
import {
  checkoutTokenQueryParam,
  setCheckoutAccessToken,
} from '@/shared/lib/checkoutTokenStorage';

/** На чужом сайте baseUrl — наш хост, иначе запрос уходит на домен страницы-хоста. */
const orderOrigin = () => String(getBaseUrl() || '').replace(/\/$/, '');
const API_BASE = () => `${orderOrigin()}/api/order`;
const orderCredentials = () => (orderOrigin() ? 'omit' : 'include');

export { setCheckoutAccessToken };

/**
 * Список доп. услуг оформления (шаг «Услуги»).
 * Формат: [{ id, title, subtitle, list, desc, price, priceNumber, img }, ...]
 *
 * @returns {Promise<Array>}
 */
export const getCheckoutServices = async () => {
  const res = await fetch(`${API_BASE()}/checkout-services/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });
  const data = await res.json().catch(() => []);
  if (!res.ok) return [];
  return Array.isArray(data) ? data : [];
};

/**
 * Нужен ли загранпаспорт по списку стран (бэкенд passport-requirements).
 *
 * @param {string[]} countries
 * @returns {Promise<{ requires_foreign_passport: boolean, needs_foreign_passport_display?: string }>}
 */
export const checkPassportRequirements = async (countries) => {
  const res = await fetch(`${API_BASE()}/passport-requirements/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: orderCredentials(),
    body: JSON.stringify({
      countries: Array.isArray(countries) ? countries : [],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Не удалось проверить требования к паспорту');
    err.status = res.status;
    throw err;
  }
  return data;
};

/**
 * Получить CSRF-токен из cookie (для Django).
 * @returns {string|null}
 */
function getCsrfToken() {
  const name = 'csrftoken';
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

/** Первое сообщение из ответа DRF (вложенные поля, напр. payer.phone). */
function firstDrfFieldError(data) {
  if (!data || typeof data !== 'object') return null;
  for (const key of Object.keys(data)) {
    if (key === 'detail') continue;
    const val = data[key];
    if (Array.isArray(val) && val.length) return String(val[0]);
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      for (const k of Object.keys(val)) {
        const inner = val[k];
        if (Array.isArray(inner) && inner.length) return String(inner[0]);
      }
    }
  }
  return null;
}

/**
 * Создать заявку на тур по tour_id.
 * Требует авторизации (сессия). Данные тура и перелётов подтягиваются с Tourvisor на бэкенде.
 *
 * @param {number} tourId — идентификатор тура (Tourvisor)
 * @param {string} [currency='RUB'] — валюта (RUB, EUR, USD и т.д.)
 * @returns {Promise<Object>} созданная заявка (id, tour_id, status, detail, flight_items, ...)
 * @throws {Error} при ошибке (в т.ч. 401 — не авторизован, 400 — неверные данные, 502 — ошибка Tourvisor)
 */
export const createTourOrder = async (tourId, currency = 'RUB') => {
  const res = await fetch(`${API_BASE()}/tours/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: orderCredentials(),
    body: JSON.stringify({ tour_id: Number(tourId), currency: String(currency).trim() || 'RUB' }),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok) {
    throw new Error(data.error || data.detail || 'Не удалось создать заявку');
  }

  return data;
};

/**
 * Получить заявку на тур по id (только свою).
 * Требует авторизации. 404 — заявка не найдена или чужая.
 *
 * @param {number|string} orderId — id заявки (TourOrder.pk)
 * @returns {Promise<Object>} заявка (id, tour_id, currency, status, detail, flight_item, travelers, payer, ...)
 * @throws {Error} при ошибке (401 — не авторизован, 404 — заявка не найдена)
 */
export const getTourOrder = async (orderId) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }

  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/tours/${id}/${q}`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    const err = new Error(data.error || 'Заявка не найдена');
    err.status = res.status;
    throw err;
  }

  return data;
};

/**
 * Удалить заявку на тур. Разрешено только владельцу (проверка на бэкенде).
 * Требует авторизации. 404 — заявка не найдена или чужая.
 *
 * @param {number|string} orderId — id заявки (TourOrder.pk)
 * @returns {Promise<void>}
 * @throws {Error} при ошибке (401 — не авторизован, 403/404 — нет прав или заявка не найдена)
 */
export const deleteTourOrder = async (orderId) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }

  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/tours/${id}/${q}`, {
    method: 'DELETE',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    const err = new Error(data.error || data.detail || 'Не удалось удалить заявку');
    err.status = res.status;
    throw err;
  }
};

/**
 * Список заявок на туры текущего пользователя (последние сначала).
 * Требует авторизации.
 *
 * @returns {Promise<Array>} массив заявок (id, tour_id, detail, flight_item, travelers, payer, ...)
 */
export const getTourOrderList = async () => {
  const res = await fetch(`${API_BASE()}/tours/list/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });
  const data = await res.json().catch(() => []);
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok) return [];
  return Array.isArray(data) ? data : [];
};

/**
 * Обновить заявку (PATCH): payment_type и/или данные плательщика.
 * Требует авторизации. Только своя заявка.
 *
 * @param {number|string} orderId — id заявки
 * @param {Object} payload — { payment_type?: 'online' | 'request', payer?: { last_name, first_name, birth_date, gender, ... } }
 * @returns {Promise<Object>} обновлённая заявка
 */
// ===================== Круизы =====================

/**
 * Создать заявку на круиз из полного payload (cruise, cabin, cabinPrice, ship, ...).
 * Требует авторизации.
 *
 * @param {Object} payload — полный payload круиза с фронтенда
 * @returns {Promise<Object>} созданная заявка
 */
export const createCruiseOrder = async (payload) => {
  const res = await fetch(`${API_BASE()}/cruises/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: orderCredentials(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok) {
    throw new Error(data.error || data.detail || 'Не удалось создать заявку на круиз');
  }
  return data;
};

/**
 * Получить заявку на круиз по id (только свою).
 * @param {number|string} orderId
 * @returns {Promise<Object>}
 */
export const getCruiseOrder = async (orderId) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }
  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/cruises/${id}/${q}`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    const err = new Error(data.error || 'Заявка не найдена');
    err.status = res.status;
    throw err;
  }
  return data;
};

/**
 * Список заявок на круизы текущего пользователя (последние сначала).
 * @returns {Promise<Array>}
 */
export const getCruiseOrderList = async () => {
  const res = await fetch(`${API_BASE()}/cruises/list/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });
  const data = await res.json().catch(() => []);
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok) return [];
  return Array.isArray(data) ? data : [];
};

/**
 * Обновить заявку на круиз (PATCH).
 * @param {number|string} orderId
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export const patchCruiseOrder = async (orderId, payload) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }
  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/cruises/${id}/${q}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: orderCredentials(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    const err = new Error(
      data.error ||
        data.detail ||
        firstDrfFieldError(data) ||
        'Не удалось сохранить заявку',
    );
    err.status = res.status;
    throw err;
  }
  return data;
};

/**
 * Удалить заявку на круиз.
 * @param {number|string} orderId
 * @returns {Promise<void>}
 */
export const deleteCruiseOrder = async (orderId) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }
  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/cruises/${id}/${q}`, {
    method: 'DELETE',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: orderCredentials(),
  });
  if (res.status === 401 || res.status === 403) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok && res.status !== 204) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.error || data.detail || 'Не удалось удалить заявку');
    err.status = res.status;
    throw err;
  }
};

// ===================== Туры (PATCH) =====================

export const patchTourOrder = async (orderId, payload) => {
  const id = Number(orderId);
  if (!Number.isFinite(id)) {
    const err = new Error('Заявка не найдена');
    err.status = 404;
    throw err;
  }

  const q = checkoutTokenQueryParam(id, 'token');
  const res = await fetch(`${API_BASE()}/tours/${id}/${q}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: orderCredentials(),
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (res.status === 404 || !res.ok) {
    const err = new Error(
      data.error ||
        data.detail ||
        firstDrfFieldError(data) ||
        'Не удалось сохранить заявку',
    );
    err.status = res.status;
    throw err;
  }

  return data;
};
