/**
 * API клиент для работы с FAQ
 */

const API_BASE_URL = '/api';

/**
 * Получить список FAQ
 * @returns {Promise} Список FAQ
 */
export const fetchFAQ = async () => {
  const response = await fetch(`${API_BASE_URL}/faq/`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch FAQ: ${response.statusText}`);
  }
  
  return response.json();
};
