/**
 * Гостевой токен оформления заказа.
 * Живёт в sessionStorage, чтобы ссылка «без входа» переживала переход между шагами
 * и не оставалась в localStorage после закрытия вкладки.
 */

const storageKey = (orderId) => `checkout_access_token:${orderId}`;

function storage() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage;
}

export function setCheckoutAccessToken(orderId, token) {
  const store = storage();
  if (!store || orderId == null || token == null || token === "") return;
  store.setItem(storageKey(orderId), String(token));
}

export function getCheckoutAccessToken(orderId) {
  const store = storage();
  if (!store || orderId == null) return null;
  return store.getItem(storageKey(orderId));
}

/** Хвост query для URL заявки: `?token=...` или пустая строка. */
export function checkoutTokenQueryParam(orderId, name = "token") {
  const token = getCheckoutAccessToken(orderId);
  if (!token) return "";
  const params = new URLSearchParams();
  params.set(name, token);
  return `?${params.toString()}`;
}
