/**
 * API клиент для сохранённых паспортов.
 * Базовый путь: /api/personal/saved-passports/
 */

const API_BASE = '/api/personal/saved-passports';

function getCsrfToken() {
  const value = `; ${document.cookie}`;
  const parts = value.split('; csrftoken=');
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

const headers = () => ({
  'Content-Type': 'application/json',
  'X-CSRFToken': getCsrfToken() || '',
});

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.detail || data[Object.keys(data)[0]]?.[0] || 'Ошибка запроса';
    throw new Error(msg);
  }
  return data;
}

/** Получить все сохранённые паспорта текущего пользователя. */
export const fetchSavedPassports = async () => {
  const res = await fetch(`${API_BASE}/`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
  });
  return handleResponse(res);
};

/** Создать новый сохранённый паспорт. */
export const createSavedPassport = async (payload) => {
  const res = await fetch(`${API_BASE}/`, {
    method: 'POST',
    headers: headers(),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

/** Обновить сохранённый паспорт (partial). */
export const updateSavedPassport = async (id, payload) => {
  const res = await fetch(`${API_BASE}/${id}/`, {
    method: 'PATCH',
    headers: headers(),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

/** Удалить сохранённый паспорт. */
export const deleteSavedPassport = async (id) => {
  const res = await fetch(`${API_BASE}/${id}/`, {
    method: 'DELETE',
    headers: headers(),
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || 'Не удалось удалить');
  }
};
