import { matchPath } from "@/shared/lib/router";

/** Полные пути без динамики — O(1) подпись */
const EXACT_LABELS = {
  "/": "Главная",
  "/tours": "Туры",
  "/cruises": "Круизы",
  "/news": "Новости",
  "/favorites": "Избранное",
  "/contacts": "Контакты",
  "/policy": "Политика конфиденциальности",
  "/public-offer": "Публичные оферты",
  "/third-parties": "Перечень третьих лиц",
  "/recommendation-technologies": "Правила рекомендательных технологий",
  "/stock": "Акции",
  "/faq": "Частые вопросы",
  "/login": "Вход",
  "/requisites": "Реквизиты",
  "/support": "Поддержка",
  "/profile": "Профиль",
  "/profile/personal": "Личные данные",
  "/profile/history": "История",
  /** Иначе сработает паттерн history/:id с id = cruise */
  "/profile/history/cruise": "Круиз",
  "/loyalty-program": "Программа лояльности",
  "/profile/trips": "Мои поездки",
  "/profile/trips/tours": "Туры",
  "/profile/trips/cruise": "Круизы",
  "/profile/checkout": "Оформление",
  "/profile/cruise-checkout": "Оформление круиза",
};

/**
 * Динамические маршруты — сначала более длинные (конкретнее), иначе
 * `/profile/checkout/:orderId` перехватит `/profile/checkout/:orderId/services`.
 */
const PATTERN_LABELS = [
  { path: "/profile/checkout/:orderId/services", label: "Услуги" },
  { path: "/profile/checkout/:orderId/payment", label: "Оплата" },
  { path: "/profile/checkout/:orderId/final", label: "Завершение" },
  { path: "/profile/cruise-checkout/:orderId/services", label: "Услуги" },
  { path: "/profile/cruise-checkout/:orderId/payment", label: "Оплата" },
  { path: "/profile/cruise-checkout/:orderId/final", label: "Завершение" },
  { path: "/profile/history/cruise/:orderId", label: "Заказ" },
  { path: "/tours/:id", label: "Детали тура" },
  { path: "/cruises/:id", label: "Детали круиза" },
  { path: "/news/:id", label: "Новость" },
  { path: "/hotel/:id", label: "Отель" },
  { path: "/hotel-search/:id", label: "Поиск отелей" },
  { path: "/avia-search/:id", label: "Авиабилеты" },
  { path: "/profile/history/:id", label: "Просмотр заказа" },
  { path: "/profile/checkout/:orderId", label: "Оформление" },
  { path: "/profile/cruise-checkout/:orderId", label: "Оформление круиза" },
];

const SEGMENT_HINTS = {
  "avia-search": "Авиабилеты",
  "hotel-search": "Поиск отелей",
};

function segmentCount(path) {
  return path.split("/").filter(Boolean).length;
}

function sortPatternsByDepth() {
  return [...PATTERN_LABELS].sort((a, b) => segmentCount(b.path) - segmentCount(a.path));
}

const SORTED_PATTERNS = sortPatternsByDepth();

function fallbackLabel(segment) {
  if (!segment) return "Страница";
  if (SEGMENT_HINTS[segment]) return SEGMENT_HINTS[segment];
  if (/^\d+$/.test(segment)) return "Страница";
  if (/^[0-9a-f-]{12,}$/i.test(segment)) return "Детали";
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
}

function resolveLabelForPrefix(prefix) {
  const exact = EXACT_LABELS[prefix];
  if (exact) return exact;

  for (const { path, label } of SORTED_PATTERNS) {
    if (matchPath({ path, end: true }, prefix)) return label;
  }

  const parts = prefix.split("/").filter(Boolean);
  return fallbackLabel(parts[parts.length - 1] ?? "");
}

/**
 * Цепочка префиксов: `/`, `/a`, `/a/b`, … для pathname `/a/b`.
 */
export function buildPrefixPaths(pathname) {
  if (!pathname || pathname === "/") return [];
  const parts = pathname.split("/").filter(Boolean);
  const out = ["/"];
  let acc = "";
  for (const part of parts) {
    acc += `/${part}`;
    out.push(acc);
  }
  return out;
}

/**
 * @returns {{ label: string, to: string }[]}
 */
export function buildBreadcrumbsFromPathname(pathname) {
  const prefixes = buildPrefixPaths(pathname);
  return prefixes.map((to) => ({
    to,
    label: resolveLabelForPrefix(to),
  }));
}
