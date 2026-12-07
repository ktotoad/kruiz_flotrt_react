/**
 * API клиент для работы с новостями
 */

const API_BASE_URL = '/api';

/**
 * Получить список новостей
 * @param {Object} params - Параметры запроса (category, page, search)
 * @returns {Promise} Список новостей
 */
export const fetchNews = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  if (params.category) {
    queryParams.append('category', params.category);
  }
  if (params.search) {
    queryParams.append('search', params.search);
  }
  if (params.page) {
    queryParams.append('page', params.page);
  }

  const queryString = queryParams.toString();
  const url = `${API_BASE_URL}/news/${queryString ? `?${queryString}` : ''}`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch news: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить детальную информацию о новости
 * @param {number} id - ID новости
 * @returns {Promise} Детальная информация о новости
 */
export const fetchNewsDetail = async (id) => {
  const response = await fetch(`${API_BASE_URL}/news/${id}/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch news detail: ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Получить список категорий
 * @returns {Promise} Список категорий
 */
export const fetchCategories = async () => {
  const response = await fetch(`${API_BASE_URL}/categories/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch categories: ${response.statusText}`);
  }
  
  return response.json();
};
