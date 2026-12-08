"use client";

/**
 * Виджет круизов: поиск, карточка и оформление остаются в контейнере.
 * Браузерный адрес страницы-хоста не меняется.
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { initWidgetConfig } from "@/shared/config/widgetConfig";
import { initWidgetLocation } from "@/shared/lib/widgetHistory";
import { useLocation } from "@/shared/lib/router";

import Cruises from "@/pages/cruises";
import CruisesDetail from "@/pages/cruises-detail";
import LoginPage from "@/pages/login";
import Profile from "@/pages/profile";
import CruiseCheckout from "@/pages/profile/cruise-checkout/CruiseCheckout";
import PersonalData from "@/pages/profile/ui/PersonalData/PersonalData";
import Services from "@/pages/profile/ui/Services/Services";
import Payment from "@/pages/profile/ui/Payment/ui/Payment";
import Final from "@/pages/profile/ui/Final/Final";

import "@/shared/styles/fonts.css";
import "@/shared/styles/style.css";
import "../../app/globals.css";

const DEFAULT_CONTAINER_ID = "cruises-widget";

const FONT_FILES = {
  400: "Montserrat-Regular.woff",
  500: "Montserrat-Medium.woff",
  600: "Montserrat-SemiBold.woff",
  700: "Montserrat-Bold.woff",
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

function readConfig() {
  const globalCfg = (typeof window !== "undefined" && window.__CRUISES_WIDGET_CONFIG__) || {};
  const container = document.getElementById(globalCfg.containerId || DEFAULT_CONTAINER_ID);
  const dataCfg = container?.dataset || {};
  return {
    apiBaseUrl: globalCfg.apiBaseUrl || dataCfg.apiBase || "",
    baseUrl: globalCfg.baseUrl || dataCfg.baseUrl || "",
    containerId: globalCfg.containerId || dataCfg.containerId || DEFAULT_CONTAINER_ID,
  };
}

function injectWidgetFonts(baseUrl) {
  if (!baseUrl || typeof document === "undefined") return;
  if (document.getElementById("cruises-widget-fonts")) return;

  const origin = baseUrl.replace(/\/$/, "");
  const style = document.createElement("style");
  style.id = "cruises-widget-fonts";
  style.textContent = Object.entries(FONT_FILES)
    .map(
      ([weight, file]) => `
@font-face {
  font-family: 'Montserrat';
  src: url('${origin}/assets/fonts/Montserrat/${file}') format('woff');
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
}`,
    )
    .join("\n");
  document.head.appendChild(style);
}

function WidgetRoutes() {
  const { pathname } = useLocation();

  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return <LoginPage />;
  }

  if (pathname.startsWith("/profile/cruise-checkout/")) {
    let step = <PersonalData />;
    if (pathname.endsWith("/services")) step = <Services />;
    else if (pathname.endsWith("/payment")) step = <Payment />;
    else if (pathname.endsWith("/final")) step = <Final />;
    return (
      <Profile>
        <CruiseCheckout>{step}</CruiseCheckout>
      </Profile>
    );
  }

  if (/^\/cruises\/[^/]+$/.test(pathname)) {
    return <CruisesDetail />;
  }

  return <Cruises />;
}

function mount() {
  const cfg = readConfig();
  const container = document.getElementById(cfg.containerId);

  if (!container) {
    console.warn(`[CruisesWidget] Container #${cfg.containerId} not found.`);
    return;
  }

  window.__CRUISES_WIDGET_ACTIVE__ = true;
  initWidgetConfig({
    infoflotApiBaseUrl: cfg.apiBaseUrl || "/api/infoflot",
    baseUrl: cfg.baseUrl || "",
  });
  initWidgetLocation("/cruises", "");
  injectWidgetFonts(cfg.baseUrl);

  const root = createRoot(container);
  root.render(
    <QueryClientProvider client={queryClient}>
      <main id="page" className="page">
        <WidgetRoutes />
      </main>
    </QueryClientProvider>,
  );
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
}
