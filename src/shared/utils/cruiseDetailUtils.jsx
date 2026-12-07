export function parseDescription(html) {
  return html
    .replace(/<[^>]+>/g, '') // убираем теги
    .replace(/\s+/g, ' ')     // убираем лишние пробелы
    .trim();
}

/**
 * Очищает и нормализует HTML-текст описания круиза/теплохода из API Infoflot
 * - Удаляет все атрибуты style
 * - Удаляет все <br>
 * - Преобразует <strong> в <h3 class="cruiseDetailDescSectionTitle">
 * - Удаляет ВСЕ теги <img> (иконки-флажки и любые другие изображения)
 * - Удаляет секцию "РАЗВЛЕЧЕНИЯ И УСЛУГИ" (в любом регистре) и весь текст после неё
 *
 * @param {string} html - сырой HTML из API
 * @returns {string} очищенный HTML
 */
export const cleanCruiseHtml = (html) => {
  if (!html || typeof html !== "string") return "";

  let cleaned = html
    // 1. Удаляем все атрибуты style
    .replace(/style="[^"]*"/gi, "")
    // 2. Удаляем все <br> и <br />
    .replace(/<br\s*\/?>/gi, " ")
    // 3. Удаляем ВСЕ теги <img> (включая самозакрывающиеся)
    .replace(/<img[^>]*>/gi, "")
    // 4. Заменяем <strong> на <h3 class="cruiseDetailDescSectionTitle">
    .replace(/<strong>(.*?)<\/strong>/gi, '<h3 class="cruiseDetailDescSectionTitle">$1</h3>')
    // 5. Убираем пустые <p>
    .replace(/<p>\s*<\/p>/gi, "")
    // 6. Нормализуем пробелы
    .replace(/\s+/g, " ")
    .trim();

  // 7. Обрезаем всё после "РАЗВЛЕЧЕНИЯ И УСЛУГИ" (гибко, с учётом вложенных тегов)
  const entertainmentRegex = /<[^>]*>([^<]*развлечения\s*и\s*услуги[^<]*)<\/[^>]*>/i;

  if (entertainmentRegex.test(cleaned)) {
    const match = cleaned.match(/(.*?)(<[^>]*>[^<]*развлечения\s*и\s*услуги[^<]*<\/[^>]*>[\s\S]*)/i);
    if (match && match[1]) {
      cleaned = match[1].trim();
    }
  }

  // 8. Финальная очистка вложенных тегов
  cleaned = cleaned.replace(/<p>\s*<h3/g, "<h3");
  cleaned = cleaned.replace(/<\/h3>\s*<\/p>/g, "</h3>");

  return cleaned;
};

/**
 * Форматирует HTML/текст "Что включено" в одну читаемую строку.
 * Правила:
 * - разбивает по абзацам/переносам на предложения;
 * - каждое предложение с заглавной буквы;
 * - предложения разделены точкой и пробелом;
 * - после точки и запятой всегда пробел.
 *
 * @param {string} value
 * @returns {string}
 */
export const formatIncludesText = (value) => {
  if (!value || typeof value !== "string") return "";

  // Сохраняем ссылки как плейсхолдеры, чтобы не потерять их при очистке HTML.
  const linksMap = new Map();
  let linksCounter = 0;
  const valueWithLinkTokens = value.replace(
    /<a\b[^>]*href=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi,
    (_full, _quote, href, inner) => {
      const text = String(inner || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const safeHref = String(href || "").trim();
      const token = `__LINK_TOKEN_${linksCounter++}__`;
      linksMap.set(token, `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${text || safeHref}</a>`);
      return token;
    }
  );

  // Ставим разделители между абзацами/переносами до удаления HTML.
  const withSentenceSeparators = valueWithLinkTokens
    .replace(/<\/p>\s*<p[^>]*>/gi, ". ")
    .replace(/<br\s*\/?>/gi, ". ")
    .replace(/<\/p>/gi, ". ");

  // Удаляем теги и базовые HTML-сущности.
  const rawText = withSentenceSeparators
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

  if (!rawText) return "";

  // Нормализуем лишние точки/пробелы вокруг пунктуации.
  const normalizedPunctuation = rawText
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s*\.\s*/g, ". ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s+/g, " ")
    .trim();

  // Разбиваем на предложения, убираем пустые, капитализируем.
  const sentences = normalizedPunctuation
    .split(".")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1));
  let formatted = sentences.join(". ") + (sentences.length ? "." : "");

  // Нормализуем двоеточие перед списком (иногда прилетает как ":.")
  formatted = formatted.replace(/:\s*\./g, ":");

  // Если в тексте есть буллеты, выводим их с новой строки и отступом.
  // Примеры:
  // "...: • пункт 1. • пункт 2." -> "...:<br />&nbsp;&nbsp;• пункт 1.<br />&nbsp;&nbsp;• пункт 2."
  formatted = formatted
    .replace(/\s*•\s*/g, "<br />&nbsp;&nbsp;• ")
    .replace(/^<br\s*\/?>\s*/i, "");

  // Возвращаем сохраненные ссылки назад.
  for (const [token, html] of linksMap.entries()) {
    formatted = formatted.replaceAll(token, html);
  }

  return formatted;
};

/**
 * Парсит описание в React-компоненты (альтернатива dangerouslySetInnerHTML)
 * @param {string} html
 * @returns {JSX.Element[]}
 */
export const parseDescriptionToElements = (html) => {
  if (!html) return null;

  const cleaned = cleanCruiseHtml(html);

  // Простой парсер: разбиваем по <h3> и <p>/<ul>
  const parts = cleaned.split(/(<h3 className={styled.section__title}>.*?<\/h3>)/g);

  return parts.map((part, index) => {
    if (part.includes('<h3 class="section-title">')) {
      return (
        <div
          key={index}
          dangerouslySetInnerHTML={{ __html: part }}
          className="mb-6"
        />
      );
    }
    return (
      <div
        key={index}
        dangerouslySetInnerHTML={{ __html: part }}
        className="text-gray-700 leading-relaxed mb-4"
      />
    );
  });
};

//Форматирование даты в карточке маршрута
export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const formatter = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    weekday: "short"
  });

  const parts = formatter.formatToParts(date);

  const day = parts.find(p => p.type === "day")?.value;
  const month = parts.find(p => p.type === "month")?.value;
  const weekday = parts.find(p => p.type === "weekday")?.value;

  return `${day} ${month}, ${weekday}`;
};

//Форматирование времени в карточке маршрута
export const formatTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

//Расчет длительности стоянки
export const getStayDuration = (arrival, departure) => {
  if (!arrival || !departure) return "";
  const start = new Date(arrival);
  const end = new Date(departure);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";

  const diff = end - start;
  if (!Number.isFinite(diff) || diff < 0) return "";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours} ч ${minutes.toString().padStart(2, "0")} мин`;
};