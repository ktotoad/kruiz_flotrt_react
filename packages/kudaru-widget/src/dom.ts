export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number | boolean | undefined | null>,
  children?: Array<Node | string | null | undefined>,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === "class") {
        node.className = String(value);
        continue;
      }
      if (value === true) {
        node.setAttribute(key, "");
        continue;
      }
      node.setAttribute(key, String(value));
    }
  }
  if (children) {
    for (const child of children) {
      if (child === undefined || child === null || child === "") continue;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    }
  }
  return node;
}

export function clear(node: Node): void {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function setText(node: HTMLElement, text: string): void {
  node.textContent = text;
}

export function isAllowedTourUrl(url: string, siteUrl: string): boolean {
  try {
    const parsed = new URL(url);
    const allowed = new URL(siteUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (parsed.origin !== allowed.origin) return false;
    return parsed.pathname.startsWith("/tours/");
  } catch {
    return false;
  }
}

export function isoDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatPrice(value: number, currency: string): string {
  const symbol = currency === "RUB" ? "₽" : currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;
  try {
    return `${new Intl.NumberFormat("ru-RU").format(value)} ${symbol}`;
  } catch {
    return `${value} ${symbol}`;
  }
}
