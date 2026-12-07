/** Токен только из дефисов/тире между пробелами — не считается отдельным словом. */
export const isDashOnlyToken = (token) =>
  /^[\-–—−]+$/u.test(String(token || "").trim());

/**
 * Маршрут: не более 3 цельных слов; тире между ними — разделители, в счёт не идут и в тексте сохраняются.
 * Если слов больше — обрезка после 3-го слова с «...», разделители до 3-го слова остаются.
 */
export const formatTripShort = (route) => {
  if (route == null || route === "") return "—";
  const t = String(route).trim();
  if (!t) return "—";

  const tokens = t.split(/\s+/).filter(Boolean);
  const words = tokens.filter((w) => !isDashOnlyToken(w));
  if (words.length <= 4) return t;

  const out = [];
  let wordCount = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (isDashOnlyToken(tok)) {
      if (wordCount > 0 && wordCount < 4) out.push(tok);
      continue;
    }
    if (wordCount < 4) {
      out.push(tok);
      wordCount++;
    }
  }
  return `${out.join(" ")}...`;
};

export const formatRouteShort = (route) => {
  if (!route) return "";

  const points = route
    .split("–")
    .map(p =>
      p
        .replace(/\(.*?\)/g, "") // удаляем все скобки с содержимым
        .replace(/\s+/g, " ") // лишние пробелы
        .replace(/:/g, "")
        .trim()
    )
    .filter(Boolean); // убираем пустые элементы

  if (points.length <= 4) {
    return points.join(" – ");
  }

  const first = points[0];
  const middle = points[Math.floor(points.length / 2)];
  const last = points[points.length - 1];

  return `${first} – ${middle} – ${last}`;
};