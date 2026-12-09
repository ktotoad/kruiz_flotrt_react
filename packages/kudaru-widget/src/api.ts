import type { NamedItem, PartnerConfig, SearchResponse, WidgetApiErrorShape } from "./types";

export class WidgetApiError extends Error implements WidgetApiErrorShape {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "WidgetApiError";
    this.status = status;
    this.code = code;
  }
}

export function resolveApiBase(scriptSrc?: string): string {
  const src =
    scriptSrc ||
    (typeof document !== "undefined"
      ? (document.currentScript as HTMLScriptElement | null)?.src ||
        document.querySelector<HTMLScriptElement>('script[src*="kudaru-widget.js"]')?.src
      : "") ||
    "";
  if (src) {
    try {
      const url = new URL(src, typeof window !== "undefined" ? window.location.href : "https://kuda.ru");
      return `${url.origin}/api/widget/v1`;
    } catch {
      /* fall through */
    }
  }
  return "https://kuda.ru/api/widget/v1";
}

function toQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  return search.toString();
}

export function createClient(apiBase: string) {
  async function getJson<T>(path: string, params: Record<string, string | number | undefined | null>): Promise<T> {
    const qs = toQuery(params);
    const url = `${apiBase}${path}${qs ? `?${qs}` : ""}`;
    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        headers: { Accept: "application/json" },
      });
    } catch {
      throw new WidgetApiError("Network error", 0);
    }

    let body: { error?: string; code?: string } & T;
    try {
      body = (await response.json()) as { error?: string; code?: string } & T;
    } catch {
      throw new WidgetApiError("Invalid response", response.status);
    }

    if (!response.ok) {
      throw new WidgetApiError(body.error || "Request failed", response.status, body.code);
    }
    return body;
  }

  return {
    config(key: string, lang: string) {
      return getJson<PartnerConfig>("/config", { key, lang });
    },
    departures(key: string) {
      return getJson<{ items: NamedItem[] }>("/dictionaries/departures", { key });
    },
    countries(key: string, departureId: number) {
      return getJson<{ items: NamedItem[] }>("/dictionaries/countries", {
        key,
        departureId,
      });
    },
    search(params: Record<string, string | number | undefined | null>) {
      return getJson<SearchResponse>("/tours/search", params);
    },
  };
}

export type WidgetClient = ReturnType<typeof createClient>;
