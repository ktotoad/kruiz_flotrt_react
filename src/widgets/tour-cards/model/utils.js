export const MONTHS_RU_SHORT = [
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек",
];

export const formatShortRuDate = (iso) => {
  if (!iso) return "";
  // ожидаем YYYY-MM-DD
  const [yyyy, mm, dd] = String(iso).split("-");
  const m = Number(mm);
  const d = Number(dd);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return iso;
  const month = MONTHS_RU_SHORT[m - 1] || mm;
  return `${d} ${month}`;
};

export const currencySymbol = (currency) => {
  const c = String(currency || "").toUpperCase();
  if (c === "RUB") return "₽";
  if (c === "EUR") return "€";
  if (c === "USD") return "$";
  return c || "";
};

export const operatorLogoByName = (name) => {
  const n = String(name || "").toLowerCase();
  if (n.includes("pegas")) return "/assets/img/tours/pegastouristik_logo.png";
  if (n.includes("coral")) return "/assets/img/tours/coraltravel_logo.svg";
  if (n.includes("funsun") || n.includes("fun") || n.includes("sun"))
    return "/assets/img/tours/funsun_logo.svg";
  return "/assets/img/tours/coraltravel_logo.svg";
};

export const INITIAL_RESULTS_LIMIT = 10;

/** Минимальная цена по отелю (hotel.price или минимум по турам) для сортировки */
export const getHotelSortPrice = (hotel) => {
  const p = Number(hotel?.price);
  if (Number.isFinite(p)) return p;
  if (!Array.isArray(hotel?.tours) || hotel.tours.length === 0) return Infinity;
  return hotel.tours.reduce((min, t) => {
    const v = Number(t?.price);
    return Number.isFinite(v) ? (min == null ? v : Math.min(min, v)) : min;
  }, null) ?? Infinity;
};

/** Рейтинг отеля для сортировки: rating или category */
export const getHotelSortRating = (hotel) => {
  const r = Number(hotel?.rating);
  if (Number.isFinite(r)) return r;
  const c = Number(hotel?.category);
  return Number.isFinite(c) ? c : 0;
};
