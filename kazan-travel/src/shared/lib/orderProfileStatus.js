/**
 * Статусы заказа из Django (`order.models.BaseOrder.Status`)
 * и разделение «Мои поездки» / «История».
 */

const TRIPS = new Set(["draft", "request", "unpayed", "active", "confirmed"]);
const HISTORY = new Set(["active", "confirmed", "finished", "cancelled"]);

export function normalizeOrderProfileStatus(status) {
  return String(status || "").trim().toLowerCase();
}

export function isTripsPageStatus(status) {
  return TRIPS.has(normalizeOrderProfileStatus(status));
}

export function isHistoryPageStatus(status) {
  return HISTORY.has(normalizeOrderProfileStatus(status));
}
