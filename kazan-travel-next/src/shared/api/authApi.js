/**
 * API клиент авторизации (личный кабинет) — вход по SMS.
 * Базовый путь: /api/personal/
 */

const API_BASE = '/api/personal';

/**
 * Получить значение CSRF-токена из cookie (для Django).
 * @returns {string|null}
 */
function getCsrfToken() {
  const name = 'csrftoken';
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

/**
 * Запрос кода для входа по SMS.
 * Код сохраняется на бэкенде; в ответе приходит code — на фронте выводим его в консоль (вместо реальной SMS).
 * @param {string} phone — номер телефона (любой формат, будет нормализован на бэке)
 * @returns {Promise<{ detail: string, code: string }>}
 */
export const requestCode = async (phone) => {
  const res = await fetch(`${API_BASE}/auth/request-code/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: 'include',
    body: JSON.stringify({ phone: phone.trim() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.phone?.[0] || data.detail || 'Не удалось отправить код');
  }
  return data;
};

/**
 * Проверка кода и вход. При успехе устанавливается сессия (cookie).
 * @param {string} phone — номер (тот же, что при запросе кода)
 * @param {string} code — код из SMS/консоли
 * @returns {Promise<{ user: { id, phone, profile } }>}
 */
export const verifyCode = async (phone, code) => {
  const res = await fetch(`${API_BASE}/auth/verify-code/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: 'include',
    body: JSON.stringify({ phone: phone.trim(), code: String(code).trim() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Неверный или просроченный код');
  }
  return data;
};

/**
 * Бонусы по карте клиента U-ON (bcard-bonus-by-user) для текущего пользователя.
 * @returns {Promise<{ balance: number, raw?: object|null, detail?: string }>}
 */
export const getUserBonuses = async () => {
  const res = await fetch(`${API_BASE}/bonuses/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  if (!res.ok) {
    throw new Error(data.detail || 'Не удалось загрузить бонусы');
  }
  return data;
};

/**
 * Получить текущего пользователя и профиль (по сессии).
 * @returns {Promise<{ user: { id, phone, profile } }>}
 * @throws {Error} при 401 (не авторизован)
 */
export const getMe = async () => {
  const res = await fetch(`${API_BASE}/me/`, {
    method: 'GET',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403 || !res.ok) {
    const err = new Error(data.detail || 'Необходима авторизация');
    err.status = res.status;
    throw err;
  }
  return data;
};

/**
 * Выход из аккаунта — убить Django-сессию на бэкенде.
 * @returns {Promise<{ detail: string }>}
 */
export const logout = async () => {
  const res = await fetch(`${API_BASE}/auth/logout/`, {
    method: 'POST',
    headers: { 'X-CSRFToken': getCsrfToken() || '' },
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Не удалось выйти');
  }
  return data;
};

/**
 * Обновить профиль текущего пользователя (сохранить в БД).
 * @param {Object} payload — поля профиля (last_name, first_name, birth_date, citizenship, phone, email, address, passport_series_number, passport_issue_date, passport_valid_until, passport_issued_by)
 * @returns {Promise<Object>} обновлённый профиль
 */
export const updateProfile = async (payload) => {
  const res = await fetch(`${API_BASE}/profile/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCsrfToken() || '',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data[Object.keys(data)[0]]?.[0] || 'Не удалось сохранить');
  }
  return data;
};
