"use client";

/**
 * Entry point для встраиваемого виджета поиска туров.
 * Рендерит Filter + ResultsToolbar + Cards в указанный контейнер.
 *
 * Конфигурация (до загрузки скрипта):
 *   window.__TOURS_WIDGET_CONFIG__ = {
 *     apiBaseUrl: 'https://api.kuda.ru',   // API бэкенда (обязательно при встраивании на другой домен)
 *     baseUrl: 'https://kuda.ru',          // Базовый URL для ссылок на туры
 *     containerId: 'tours-widget'          // id контейнера (по умолчанию)
 *   };
 *
 * Или через data-атрибуты на контейнере:
 *   <div id="tours-widget" data-api-base="https://api.kuda.ru" data-base-url="https://kuda.ru"></div>
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initWidgetConfig } from '@/shared/config/widgetConfig';

import Filter from '@/widgets/tour-filter';
import ResultsToolbar from '@/widgets/tour-results-toolbar';
import Cards from '@/widgets/tour-cards';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';

import '@/shared/styles/fonts.css';
import '@/shared/styles/style.css';

const DEFAULT_CONTAINER_ID = 'tours-widget';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

function readConfig() {
  const globalCfg = typeof window !== 'undefined' ? window.__TOURS_WIDGET_CONFIG__ : {};
  const container = document.getElementById(globalCfg.containerId || DEFAULT_CONTAINER_ID);
  const dataCfg = container?.dataset || {};
  return {
    apiBaseUrl: globalCfg.apiBaseUrl || dataCfg.apiBase || '',
    baseUrl: globalCfg.baseUrl || dataCfg.baseUrl || '',
    containerId: globalCfg.containerId || dataCfg.containerId || DEFAULT_CONTAINER_ID,
  };
}

function mount() {
  const cfg = readConfig();
  const container = document.getElementById(cfg.containerId);

  if (!container) {
    console.warn(`[ToursWidget] Container #${cfg.containerId} not found.`);
    return;
  }

  initWidgetConfig({
    apiBaseUrl: cfg.apiBaseUrl || '/api/tourvisor',
    baseUrl: cfg.baseUrl || '',
  });

  const initialSearch = typeof window !== 'undefined' ? window.location.search : '';
  const initialEntries = initialSearch ? [`/tours${initialSearch}`] : ['/tours'];

  const root = createRoot(container);

  const widgetTree = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={0}>
        <main id="page" className="page">
          <Filter />
          <ResultsToolbar />
          <Cards />
        </main>
      </MemoryRouter>
    </QueryClientProvider>
  );

  void useToursFilterStore.persist.rehydrate().finally(() => {
    root.render(widgetTree);
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
}
