import type { WidgetAttrs, WidgetLang, WidgetTheme } from "./types";

const MAX_LIMIT = 20;
const DEFAULT_LIMIT = 6;

export function parseLang(raw: string | null | undefined): WidgetLang {
  return raw === "en" ? "en" : "ru";
}

export function parseTheme(raw: string | null | undefined): WidgetTheme {
  return raw === "dark" ? "dark" : "light";
}

export function parseLimit(raw: string | null | undefined, fallback = DEFAULT_LIMIT): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_LIMIT, Math.max(1, n));
}

export function parseAttrs(el: Element): WidgetAttrs | null {
  const key = (el.getAttribute("data-kudaru-widget") || "").trim();
  if (!key) return null;
  return {
    key,
    lang: parseLang(el.getAttribute("data-lang")),
    theme: parseTheme(el.getAttribute("data-theme")),
    limit: parseLimit(el.getAttribute("data-limit")),
    defaultDestination: (el.getAttribute("data-default-destination") || "").trim(),
  };
}
