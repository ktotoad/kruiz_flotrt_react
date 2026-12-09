function placeName(value) {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  return String(value.name || value.russianName || value.title || "").trim();
}

/**
 * Подпись направления тура: «Казань — Анталья».
 * Принимает и заявку целиком, и `{ departure, hotel }`.
 */
export function tourOrderDirectionLabel(source) {
  if (!source) return "Тур";
  const detail = source.detail || source;
  const from = placeName(detail.departure || source.departure || detail.departureCity);
  const hotel = detail.hotel || source.hotel || {};
  const to =
    placeName(hotel.country) ||
    placeName(hotel.region) ||
    placeName(detail.country) ||
    placeName(hotel) ||
    "";
  if (from && to) return `${from} — ${to}`;
  return from || to || "Тур";
}
