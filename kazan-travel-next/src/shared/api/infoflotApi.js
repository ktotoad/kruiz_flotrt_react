/**
 * API клиент для Infoflot (круизы).
 * Базовый путь: /api/infoflot/
 */

import { getInfoflotApiBaseUrl } from '@/shared/config/widgetConfig';

const apiBase = () => String(getInfoflotApiBaseUrl() || '/api/infoflot').replace(/\/$/, '');

/**
 * Допустимые значения type для точек на маршруте (табы как на главном сайте).
 */
export const POINTS_IN_ROUTES_TYPES = [
  'riverAsOnMainSite',
  'fromSochiAsOnMainSite',
  'turkishRivieraAsOnMainSite',
  'riverForeignAsOnMainSite',
  'seaAsOnMainSite',
];

/**
 * Получить список точек на маршрутах для выбранного таба.
 * @param {string} type - riverAsOnMainSite | fromSochiAsOnMainSite | ...
 * @returns {Promise<{ count: number, data: Array<{ id: number, name: string, countryId: number, countryName: string, countryCode: string, priority: number }> }>}
 */
export const fetchPointsInRoutes = async (type) => {
  if (!type) {
    throw new Error('type is required');
  }
  const response = await fetch(`${apiBase()}/points-in-routes/?type=${encodeURIComponent(type)}`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch points-in-routes: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получить список городов отправления круизов по России и СНГ.
 * @returns {Promise<{ count: number, data: Array<{ id: number, name: string, name_en: string }> }>}
 */
export const fetchCitiesDepartures = async () => {
  const response = await fetch(`${apiBase()}/cities-departures/`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cities-departures: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Поиск круизов. Параметры как в Infoflot API.
 * @param {Object} params - limit, page, sort, dateStartFrom, dateStartTo, dateEndFrom, dateEndTo, lengthMin, lengthMax, nightsMin, nightsMax, startCity, pointsInRoute, ...
 * @returns {Promise<{ filter, pagination, data: Cruise[], excursions }>}
 */
export const fetchCruises = async (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const query = search.toString();
  const response = await fetch(`${apiBase()}/cruises/${query ? `?${query}` : ''}`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cruises: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получение конкретного круиза.
 */
export const fetchCruise = async (id) => {
  const response = await fetch(`${apiBase()}/cruises/${id}/`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cruises: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получение кают конкретного круиза.
 * 
 * @param {number|string} id — идентификатор круиза
 * @param {boolean} [isSeaFormattedCabins=false] — флаг морского круиза
 * @param {Object} [params={}] — дополнительные параметры для морских круизов
 * @param {number} [params.adults=1] — количество взрослых
 * @param {number} [params.children=0] — количество детей
 * @param {number} [params.childrenAge] — возраст первого ребёнка (если children > 0)
 * @returns {Promise<Object>} данные о каютах
 */
export const fetchCruiseCabins = async (
  id,
  isSeaFormattedCabins = false,
  params = {}
) => {
  let urlPath;
  let queryString = "";

  if (isSeaFormattedCabins) {
    // Морской круиз → SeaCategories
    urlPath = `cruises/SeaCategoriesV2/${id}/`;

    // Формируем query-параметры для морских круизов
    const queryParams = new URLSearchParams();

    if (params.adults !== undefined) {
      queryParams.append("adults", params.adults);
    }
    if (params.children !== undefined) {
      queryParams.append("children", params.children);
    }
    if (params.childrenAge !== undefined) {
      queryParams.append("childrenAge", params.childrenAge);
    }

    queryString = queryParams.toString();
  } else {
    // Речной круиз → обычные каюты
    urlPath = `cruises/${id}/cabins`;
  }

  // Собираем полный URL
  const fullUrl = `${apiBase()}/${urlPath}${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(fullUrl);

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cabins: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Подбор кают и расчёт стоимости (речной круиз).
 * GET https://restapi.infoflot.com/cruises/:id/cabins/search
 *
 * @param {number|string} cruiseId
 * @param {Object} [params={}]
 * @param {number} [params.adult_count]
 * @param {number} [params.retiree_count]
 * @param {number} [params.child_place_count]
 * @param {number} [params.child_without_place_count]
 * @param {string} [params.children_age] — через запятую
 * @param {string} [params.children_age_without_place]
 * @param {number} [params.cabin_id] — если поддерживается API, сужает расчёт до каюты
 * @returns {Promise<unknown>} часто массив из одного объекта-карты { [cabin_id]: { total, cabin_name, places, ... } }}
 */
export const fetchCruiseCabinsSearch = async (cruiseId, params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const query = search.toString();
  const response = await fetch(
    `${apiBase()}/cruises/${cruiseId}/cabins/search/${query ? `?${query}` : ''}`,
  );
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cabins search: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Поиск даты теплохода конкретного круиза.
 */
export const fetchShip = async (id) => {
  const response = await fetch(`${apiBase()}/ship/${id}/`);
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cruises: ${response.statusText}`);
  }
  return response.json();
};


/**
 * Поиск конкретного города в маршруте круиза.
 */
export const fetchRouteCity = async (id) => {
  const response = await fetch(`${apiBase()}/cities/${id}/`);
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch cruises: ${response.statusText}`);
  }
  return response.json();
};

