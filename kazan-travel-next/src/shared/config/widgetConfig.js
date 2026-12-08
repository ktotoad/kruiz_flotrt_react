/**
 * Конфигурация виджета туров для встраивания на внешние страницы.
 * Используется при инициализации через embed.jsx.
 * В основном приложении — дефолтные значения (относительные пути).
 */
let config = {
  apiBaseUrl: '/api/tourvisor',
  infoflotApiBaseUrl: '/api/infoflot',
  baseUrl: '',
};

/**
 * @param {Object} cfg - { apiBaseUrl?: string, baseUrl?: string }
 */
export const initWidgetConfig = (cfg) => {
  if (cfg && typeof cfg === 'object') {
    if (cfg.apiBaseUrl != null) config.apiBaseUrl = cfg.apiBaseUrl;
    if (cfg.infoflotApiBaseUrl != null) config.infoflotApiBaseUrl = cfg.infoflotApiBaseUrl;
    if (cfg.baseUrl != null) config.baseUrl = cfg.baseUrl;
  }
};

export const getApiBaseUrl = () => config.apiBaseUrl;
export const getInfoflotApiBaseUrl = () => config.infoflotApiBaseUrl;
export const getBaseUrl = () => config.baseUrl;
