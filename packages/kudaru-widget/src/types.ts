export type WidgetLang = "ru" | "en";
export type WidgetTheme = "light" | "dark";

export interface WidgetAttrs {
  key: string;
  lang: WidgetLang;
  theme: WidgetTheme;
  limit: number;
  defaultDestination: string;
}

export interface PartnerConfig {
  partner: { name: string; key: string };
  theme: WidgetTheme;
  limit: number;
  siteUrl: string;
  defaults: {
    nightsFrom: number;
    nightsTo: number;
    adults: number;
    currency: string;
  };
}

export interface NamedItem {
  id: number;
  name: string;
}

export interface TourItem {
  id: number;
  hotelId?: number | string;
  title: string;
  destination: string;
  nights: number | null;
  price: number | null;
  currency: string;
  photo: string | null;
  date?: string | null;
  url: string;
}

export interface SearchResponse {
  items: TourItem[];
  total: number;
  status: string;
  searchId: number | null;
  hasMore: boolean;
  error?: string;
  code?: string;
}

export interface WidgetApi {
  init: (root?: ParentNode | Document) => void;
  version: string;
}

export interface WidgetApiErrorShape {
  message: string;
  code?: string;
  status: number;
}

declare global {
  interface Window {
    KudaruWidget?: WidgetApi;
  }
}
