"use client";

import NextLink from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import {
  getWidgetLocation,
  isWidgetRouter,
  subscribeWidgetLocation,
  widgetNavigate,
} from "./widgetHistory";

const WIDGET_PARAM_PATTERNS = [
  "/profile/cruise-checkout/:orderId/services",
  "/profile/cruise-checkout/:orderId/payment",
  "/profile/cruise-checkout/:orderId/final",
  "/profile/cruise-checkout/:orderId",
  "/cruises/:id",
];

function useWidgetLocation() {
  return useSyncExternalStore(subscribeWidgetLocation, getWidgetLocation, getWidgetLocation);
}

/**
 * Совместимость со старым react-router API поверх App Router.
 * Импорты `@/shared/lib/router` в интерфейсе kuda.ru ждут Link/NavLink/хуки
 * именно в этой форме (`to`, `isActive`, `navigate(url, { replace })`).
 */

function hrefFromTo(to) {
  if (typeof to === "string") return to || "/";
  if (to && typeof to === "object") {
    return `${to.pathname || "/"}${to.search || ""}${to.hash || ""}`;
  }
  return "/";
}

function isPathActive(pathname, to, end) {
  const pathOnly = hrefFromTo(to).split(/[?#]/)[0] || "/";
  if (end || pathOnly === "/") return pathname === pathOnly;
  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

/**
 * react-router `matchPath({ path, end }, pathname)`.
 * Нужен хлебным крошкам: шаблоны вида `/tours/:id`.
 */
export function matchPath(pattern, pathname) {
  const path = typeof pattern === "string" ? pattern : pattern?.path;
  const end = typeof pattern === "string" ? true : pattern?.end !== false;
  if (!path) return null;

  const expected = path.split("/").filter(Boolean);
  const actual = String(pathname || "").split("/").filter(Boolean);
  if (end ? expected.length !== actual.length : expected.length > actual.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < expected.length; i += 1) {
    const token = expected[i];
    const value = actual[i];
    if (token.startsWith(":")) {
      params[token.slice(1)] = decodeURIComponent(value);
    } else if (token !== value) {
      return null;
    }
  }

  return { params, pathname, pattern: path };
}

export function useLocation() {
  const widgetLoc = useWidgetLocation();
  const pathname = usePathname() || "/";
  const searchParams = useNextSearchParams();
  if (isWidgetRouter()) {
    return {
      pathname: widgetLoc.pathname,
      search: widgetLoc.search,
      hash: "",
      state: null,
      key: "widget",
    };
  }
  const query = searchParams?.toString() || "";
  return {
    pathname,
    search: query ? `?${query}` : "",
    hash: "",
    state: null,
    key: "default",
  };
}

export function useNavigate() {
  const router = useRouter();
  return (to, options) => {
    if (isWidgetRouter()) {
      widgetNavigate(to, options);
      return;
    }
    if (typeof to === "number") {
      if (to < 0) router.back();
      else router.forward();
      return;
    }
    const href = hrefFromTo(to);
    if (options?.replace) router.replace(href);
    else router.push(href);
  };
}

export function useParams() {
  const widgetLoc = useWidgetLocation();
  const nextParams = useNextParams() || {};
  if (!isWidgetRouter()) return nextParams;
  for (const pattern of WIDGET_PARAM_PATTERNS) {
    const matched = matchPath({ path: pattern, end: true }, widgetLoc.pathname);
    if (matched) return matched.params;
  }
  return {};
}

function queryFromNext(next, current) {
  const resolved = typeof next === "function" ? next(current) : next;
  if (resolved instanceof URLSearchParams) return resolved.toString();
  return new URLSearchParams(resolved || "").toString();
}

export function useSearchParams() {
  const widgetLoc = useWidgetLocation();
  const current = useNextSearchParams();
  const router = useRouter();
  const pathname = usePathname() || "/";
  if (isWidgetRouter()) {
    const params = new URLSearchParams(String(widgetLoc.search || "").replace(/^\?/, ""));
    const setSearchParams = (next, options) => {
      const query = queryFromNext(next, params);
      const href = query ? `${widgetLoc.pathname}?${query}` : widgetLoc.pathname;
      widgetNavigate(href, options);
    };
    return [params, setSearchParams];
  }
  const setSearchParams = (next, options) => {
    const query = queryFromNext(next, current);
    const href = query ? `${pathname}?${query}` : pathname;
    if (options?.replace) router.replace(href);
    else router.push(href);
  };
  return [current, setSearchParams];
}

function isExternalHref(href) {
  return typeof href === "string" && /^(https?:|mailto:|tel:)/.test(href);
}

function widgetClick(href, onClick) {
  return (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (isExternalHref(href)) return;
    event.preventDefault();
    widgetNavigate(href);
  };
}

export function Link({ to, href, children, onClick, ...rest }) {
  const dest = href ?? hrefFromTo(to);
  if (isWidgetRouter()) {
    return (
      <a href={dest} onClick={widgetClick(dest, onClick)} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <NextLink href={dest} onClick={onClick} {...rest}>
      {children}
    </NextLink>
  );
}

export function NavLink({ to, href, className, style, children, end, onClick, ...rest }) {
  const widgetLoc = useWidgetLocation();
  const nextPath = usePathname() || "/";
  const pathname = isWidgetRouter() ? widgetLoc.pathname : nextPath;
  const dest = href ?? to ?? "/";
  const isActive = isPathActive(pathname, dest, end);
  const classValue = typeof className === "function" ? className({ isActive }) : className;
  const styleValue = typeof style === "function" ? style({ isActive }) : style;
  const content = typeof children === "function" ? children({ isActive }) : children;
  if (isWidgetRouter()) {
    const resolved = hrefFromTo(dest);
    return (
      <a
        href={resolved}
        className={classValue}
        style={styleValue}
        aria-current={isActive ? "page" : undefined}
        onClick={widgetClick(resolved, onClick)}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <NextLink
      href={hrefFromTo(dest)}
      className={classValue}
      style={styleValue}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
      {...rest}
    >
      {content}
    </NextLink>
  );
}

export function Navigate({ to, replace = false }) {
  const router = useRouter();
  const href = hrefFromTo(to);
  useEffect(() => {
    if (isWidgetRouter()) {
      widgetNavigate(href, { replace });
      return;
    }
    if (replace) router.replace(href);
    else router.push(href);
  }, [href, replace, router]);
  return null;
}

/** В App Router вложенный экран приходит как children, Outlet не используется. */
export function Outlet() {
  return null;
}

export function BrowserRouter({ children }) {
  return children;
}

export function Routes({ children }) {
  return children;
}

export function Route() {
  return null;
}
