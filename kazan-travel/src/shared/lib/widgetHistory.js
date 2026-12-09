/**
 * Память маршрутов виджета круизов. Браузерный URL не меняется:
 * пока виджет смонтирован, Link и navigate пишут сюда.
 */

const SERVER_SNAPSHOT = { pathname: "/cruises", search: "" };

let stack = [{ ...SERVER_SNAPSHOT }];
let index = 0;
const listeners = new Set();

export function isWidgetRouter() {
  return typeof window !== "undefined" && window.__CRUISES_WIDGET_ACTIVE__ === true;
}

export function getWidgetLocation() {
  return stack[index] || SERVER_SNAPSHOT;
}

export function subscribeWidgetLocation(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  listeners.forEach((listener) => listener());
}

function parseHref(to) {
  let href = "/";
  if (typeof to === "string") href = to || "/";
  else if (to && typeof to === "object") {
    href = `${to.pathname || "/"}${to.search || ""}${to.hash || ""}`;
  }
  const url = new URL(href, "http://widget.local");
  return { pathname: url.pathname || "/", search: url.search || "" };
}

export function initWidgetLocation(pathname = "/cruises", search = "") {
  const next = { pathname: pathname || "/cruises", search: search || "" };
  stack = [next];
  index = 0;
  emit();
}

export function widgetNavigate(to, options) {
  if (typeof to === "number") {
    index = Math.max(0, Math.min(stack.length - 1, index + to));
    emit();
    return;
  }
  const next = parseHref(to);
  if (options?.replace) {
    stack[index] = next;
  } else {
    stack = stack.slice(0, index + 1);
    stack.push(next);
    index = stack.length - 1;
  }
  emit();
}
