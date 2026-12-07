const CURRENCY_SYMBOLS = {
  RUB: "₽",
  USD: "$",
  EUR: "€",
  BYN: "Br",
};

export function parseDescription(html) {
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent || el.innerText || '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Проверяет, есть ли в HTML-описании отдельное «подробное» содержание
 * (несколько абзацев, разметка и т.п.), чтобы не показывать лишнюю кнопку,
 * когда краткий и полный текст совпадают.
 */
export function hasDetailedDescription(html) {
  if (!html || !html.trim()) return false;
  const plain = parseDescription(html);
  const hasMultipleBlocks = (html.match(/<\/p\s*>/gi) || []).length >= 1
    || (html.match(/<br\s*\/?>/gi) || []).length >= 1;
  const hasMarkup = /<(strong|em|ul|ol|li|div)\b/i.test(html);
  const rawLonger = html.replace(/\s+/g, ' ').trim().length > plain.replace(/\s+/g, ' ').length + 15;
  return hasMultipleBlocks || hasMarkup || rawLonger;
}

/**
 * Форматирует цену с автоматическим выбором символа валюты
 * 
 * @param {number} price 
 * @param {string} [currencyCode="RUB"] - код валюты (RUB, USD, EUR, BYN...)
 * @returns {string}
 */

export const formatPrice = (price, currencyCode = "RUB") => {
  if (price == null || !Number.isFinite(price)) {
    return "-";
  }

  const symbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
  const rounded = Math.round(price);
  const formatted = rounded.toLocaleString("ru-RU");

  return `${formatted} ${symbol}`;
};