import type { WidgetLang } from "./types";

export const STRINGS = {
  ru: {
    title: "Поиск туров",
    departure: "Откуда",
    destination: "Направление",
    dateFrom: "Дата от",
    dateTo: "Дата до",
    nightsFrom: "Ночей от",
    nightsTo: "Ночей до",
    adults: "Взрослых",
    budget: "Бюджет до, ₽",
    budgetPlaceholder: "неважно",
    search: "Найти",
    more: "Показать ещё",
    loading: "Ищем туры…",
    empty: "Ничего не нашлось. Измените параметры поиска.",
    error: "Не удалось загрузить туры. Попробуйте ещё раз.",
    invalidKey: "Виджет не настроен: неизвестный ключ партнёра.",
    disabledKey: "Виджет отключён.",
    originDenied: "Этот сайт не может показывать виджет.",
    details: "Подробнее",
    from: "от",
    nights: (n: number) => `${n} ноч${n === 1 ? "ь" : n < 5 ? "и" : "ей"}`,
    select: "Выберите",
    loadingList: "Загрузка…",
  },
  en: {
    title: "Search tours",
    departure: "From",
    destination: "Destination",
    dateFrom: "Date from",
    dateTo: "Date to",
    nightsFrom: "Nights from",
    nightsTo: "Nights to",
    adults: "Adults",
    budget: "Budget up to, ₽",
    budgetPlaceholder: "any",
    search: "Search",
    more: "Show more",
    loading: "Searching tours…",
    empty: "No tours found. Try different dates or destination.",
    error: "Could not load tours. Please try again.",
    invalidKey: "Widget is not configured: unknown partner key.",
    disabledKey: "This widget has been disabled.",
    originDenied: "This site is not allowed to show the widget.",
    details: "Details",
    from: "from",
    nights: (n: number) => `${n} night${n === 1 ? "" : "s"}`,
    select: "Select",
    loadingList: "Loading…",
  },
} as const;

export type Dict = (typeof STRINGS)[WidgetLang];

export function t(lang: WidgetLang): Dict {
  return STRINGS[lang] ?? STRINGS.ru;
}
