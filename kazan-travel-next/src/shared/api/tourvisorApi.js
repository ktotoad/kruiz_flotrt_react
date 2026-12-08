/**
 * API клиент для работы с Tourvisor API
 */
import { getApiBaseUrl } from '@/shared/config/widgetConfig';

const getBase = () => getApiBaseUrl();

/**
 * Получить список городов вылета
 * @returns {Promise} Список городов вылета
 */
export const fetchDepartures = async () => {
  const response = await fetch(`${getBase()}/departures/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch departures: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список стран для указанного города вылета
 * @param {number} departureId - ID города вылета
 * @returns {Promise} Список стран
 */
export const fetchCountries = async (departureId) => {
  if (!departureId) {
    throw new Error('departureId is required');
  }
  
  const response = await fetch(`${getBase()}/countries/?departureId=${departureId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch countries: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список валют
 * @returns {Promise} Список валют
 */
export const fetchCurrencies = async () => {
  const response = await fetch(`${getBase()}/currencies/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch currencies: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список услуг отеля для указанной страны
 * @param {number} countryId - ID страны
 * @returns {Promise} Список услуг отеля
 */
export const fetchHotelGroupServices = async (countryId) => {
  if (!countryId) {
    throw new Error('countryId is required');
  }
  
  const response = await fetch(`${getBase()}/hotel-group-services/?countryId=${countryId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch hotel group services: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список типов отелей для указанной страны
 * @param {number} countryId - ID страны
 * @returns {Promise} Список типов отелей
 */
export const fetchHotelTypes = async (countryId) => {
  if (!countryId) {
    throw new Error('countryId is required');
  }
  
  const response = await fetch(`${getBase()}/hotel-types/?countryId=${countryId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch hotel types: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список типов питания
 * @returns {Promise} Список типов питания
 */
export const fetchMeals = async () => {
  const response = await fetch(`${getBase()}/meals/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch meals: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список туроператоров для указанного города вылета и страны
 * @param {number} departureId - ID города вылета
 * @param {number} countryId - ID страны
 * @returns {Promise} Список туроператоров
 */
export const fetchOperators = async (departureId, countryId) => {
  if (!departureId || !countryId) {
    throw new Error('departureId and countryId are required');
  }
  
  const response = await fetch(`${getBase()}/operators/?departureId=${departureId}&countryId=${countryId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch operators: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список курортов для указанной страны
 * @param {number} countryId - ID страны
 * @returns {Promise} Список курортов
 */
export const fetchRegions = async (countryId) => {
  if (!countryId) {
    throw new Error('countryId is required');
  }
  
  const response = await fetch(`${getBase()}/regions/?countryId=${countryId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch regions: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список отелей для указанной страны с фильтрами
 * @param {number} countryId - ID страны (обязательный)
 * @param {Object} options - Дополнительные параметры запроса
 * @param {number} [options.regionId] - ID курорта
 * @param {number} [options.category] - Категория (от и выше)
 * @param {number[]} [options.types] - Типы отеля
 * @param {number} [options.rating] - Рейтинг (от и выше)
 * @param {number} [options.page=1] - Страница
 * @param {number} [options.limit] - Размер страницы (если не задан — поведение бэкенда по умолчанию)
 * @param {string} [options.q] - Подстрока поиска по названию (обработка на бэкенде)
 * @returns {Promise} Список отелей
 */
export const fetchHotels = async (countryId, options = {}) => {
  if (!countryId) {
    throw new Error('countryId is required');
  }

  const searchParams = new URLSearchParams();
  searchParams.set('countryId', String(countryId));

  if (options.regionId != null) searchParams.set('regionId', String(options.regionId));
  if (options.category != null) searchParams.set('category', String(options.category));
  if (options.rating != null) searchParams.set('rating', String(options.rating));
  if (options.page != null) searchParams.set('page', String(options.page));
  if (options.limit != null) searchParams.set('limit', String(options.limit));
  const qTrimmed =
    typeof options.q === 'string' ? options.q.trim() : '';
  if (qTrimmed) searchParams.set('q', qTrimmed);

  if (Array.isArray(options.types) && options.types.length > 0) {
    // backend поддерживает и повторяющиеся параметры, и строку через запятую
    searchParams.set('types', options.types.join(','));
  }

  const response = await fetch(`${getBase()}/hotels/?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch hotels: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Получить детальную информацию по отелю (включая фотографии).
 *
 * @param {number|string} hotelId
 * @returns {Promise<any>}
 */
export const fetchHotelDetails = async (hotelId) => {
  if (!hotelId) throw new Error('hotelId is required');
  const response = await fetch(`${getBase()}/hotels/${hotelId}/`);
  if (!response.ok) {
    throw new Error(`Failed to fetch hotel details: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Начать поиск туров (создаёт searchId).
 * Используем POST, чтобы не раздувать query string.
 *
 * @param {Object} params - Параметры поиска в формате Tourvisor (departureId, countryId, dateFrom, ...)
 * @returns {Promise<{searchId:number}>}
 */
export const startTourSearch = async (params) => {
  const response = await fetch(`${getBase()}/tours/search/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(params || {}),
  });

  if (!response.ok) {
    throw new Error(`Failed to start tour search: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Получить результаты поиска по searchId (накопительно на текущий момент).
 *
 * @param {number} searchId
 * @param {Object} options
 * @param {number} [options.limit=25]
 * @returns {Promise<any>}
 */
export const fetchTourSearchResults = async (searchId, options = {}) => {
  if (!searchId) throw new Error('searchId is required');
  const limit = options.limit ?? 25;

  const response = await fetch(`${getBase()}/tours/search/${searchId}/?limit=${encodeURIComponent(limit)}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch tour search results: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получить статус поиска по searchId.
 *
 * @param {number} searchId
 * @param {Object} options
 * @param {boolean} [options.operatorStatus=false]
 * @returns {Promise<any>}
 */
export const fetchTourSearchStatus = async (searchId, options = {}) => {
  if (!searchId) throw new Error('searchId is required');
  const operatorStatus = options.operatorStatus ?? false;

  const response = await fetch(
    `${getBase()}/tours/search/${searchId}/status/?operatorStatus=${encodeURIComponent(String(!!operatorStatus))}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch tour search status: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Продолжить поиск по searchId.
 *
 * @param {number} searchId
 * @returns {Promise<any>}
 */
export const continueTourSearch = async (searchId) => {
  if (!searchId) throw new Error('searchId is required');
  const response = await fetch(`${getBase()}/tours/search/${searchId}/continue/`);
  if (!response.ok) {
    throw new Error(`Failed to continue tour search: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получить информацию о туре по его идентификатору.
 *
 * @param {number|string} tourId
 * @param {string} currency - ISO-код валюты (например RUB)
 * @returns {Promise<any>}
 */
export const fetchTourDetail = async (tourId, currency) => {
  if (!tourId) throw new Error('tourId is required');
  if (!currency) throw new Error('currency is required');

  const response = await fetch(
    `${getBase()}/tours/${tourId}/?currency=${encodeURIComponent(currency)}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch tour detail: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Получить перелёты тура (актуализация).
 *
 * @param {number|string} tourId
 * @param {string} currency - ISO-код валюты (например RUB)
 * @returns {Promise<any>}
 */
export const fetchTourFlights = async (tourId, currency) => {
  if (!tourId) throw new Error('tourId is required');
  if (!currency) throw new Error('currency is required');

  const response = await fetch(
    `${getBase()}/tours/${tourId}/flights/?currency=${encodeURIComponent(currency)}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch tour flights: ${response.statusText}`);
  }
  return response.json();
};
