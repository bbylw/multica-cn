import {
  useEffect,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

import { scrollBehavior } from "./hooks";

const NAV_EVENT = "multica:navigate";
const RESELECT_EVENT = "multica:reselect";
const ENV = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const RAW_BASE = ENV?.BASE_URL || "/";
export const BASE_PATH = RAW_BASE.replace(/\/$/, "");
export const SITE_URL =
  typeof window !== "undefined"
    ? `${window.location.origin}${BASE_PATH}`
    : "https://multica.ndjp.net";

export type Route = { path: string; hash: string };

function normalizePath(pathname: string) {
  let value = pathname;
  if (BASE_PATH && (value === BASE_PATH || value.startsWith(`${BASE_PATH}/`))) {
    value = value.slice(BASE_PATH.length) || "/";
  }
  value = value.replace(/\/+$/, "");
  return value === "" ? "/" : value;
}

let cachedKey = "";
let cached: Route = { path: "/", hash: "" };

function getSnapshot(): Route {
  const { pathname, search, hash } = window.location;
  const key = pathname + search + hash;
  if (key !== cachedKey) {
    cachedKey = key;
    let decoded = hash.replace(/^#/, "");
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      /* keep raw hash when it is not valid percent-encoding */
    }
    cached = { path: normalizePath(pathname), hash: decoded };
  }
  return cached;
}

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  window.addEventListener(NAV_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
    window.removeEventListener(NAV_EVENT, callback);
  };
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, getSnapshot, () => ({ path: "/", hash: "" }));
}

export function withBase(to: string) {
  if (!to.startsWith("/")) return to;
  if (!BASE_PATH) return to;
  return `${BASE_PATH}${to === "/" ? "/" : to}`;
}

export function navigate(to: string, options: { replace?: boolean } = {}) {
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    window.location.href = to;
    return;
  }
  const resolved = to.startsWith("#") ? `${window.location.pathname}${to}` : to;
  const url = new URL(resolved, window.location.origin);
  if (url.origin !== window.location.origin) {
    window.location.href = to;
    return;
  }
  const next = url.pathname + url.search + url.hash;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (next === current) {
    window.dispatchEvent(new Event(NAV_EVENT));
    window.dispatchEvent(new Event(RESELECT_EVENT));
    return;
  }
  if (options.replace) window.history.replaceState(null, "", next);
  else window.history.pushState(null, "", next);
  window.dispatchEvent(new Event(NAV_EVENT));
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  children: ReactNode;
  external?: boolean;
};

export function Link({ to, children, onClick, external, ...rest }: LinkProps) {
  const isExternal = external || /^(https?:|mailto:|tel:)/.test(to);
  const isHash = to.startsWith("#");
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      isExternal ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (isHash) {
      navigate(`${window.location.pathname}${to}`);
    } else {
      navigate(withBase(to));
    }
  };
  const href = isExternal ? to : isHash ? to : withBase(to);
  return (
    <a
      href={href}
      onClick={handleClick}
      {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}

function scrollToHash(
  hash: string,
  behavior: ScrollBehavior = "instant",
  cancelled?: () => boolean,
) {
  if (!hash) {
    if (!cancelled?.()) window.scrollTo({ top: 0, left: 0, behavior });
    return;
  }
  const id = hash.replace(/^#/, "");
  let attempts = 0;
  let timer = 0;
  const tryScroll = () => {
    if (cancelled?.()) return;
    const node = document.getElementById(id);
    if (node) {
      node.scrollIntoView({ behavior, block: "start" });
      return;
    }
    attempts += 1;
    if (attempts < 200) timer = window.setTimeout(tryScroll, 16);
  };
  tryScroll();
  return () => window.clearTimeout(timer);
}

export function useScrollManager(route: Route) {
  useEffect(() => {
    if (route.hash) {
      let cancelled = false;
      let cancelScroll: (() => void) | undefined;
      cancelScroll = scrollToHash(route.hash, "instant", () => cancelled);
      return () => {
        cancelled = true;
        cancelScroll?.();
      };
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [route.path, route.hash]);
}

/** Clicking a link to the current URL re-centers its target instead of doing nothing. */
export function useReselectScroll() {
  useEffect(() => {
    const onReselect = () => {
      const raw = window.location.hash.replace(/^#/, "");
      let hash = raw;
      try {
        hash = decodeURIComponent(raw);
      } catch {
        /* keep raw hash when it is not valid percent-encoding */
      }
      const behavior = scrollBehavior();
      if (!hash) {
        window.scrollTo({ top: 0, left: 0, behavior });
        return;
      }
      scrollToHash(`#${hash}`, behavior);
    };
    window.addEventListener(RESELECT_EVENT, onReselect);
    return () => window.removeEventListener(RESELECT_EVENT, onReselect);
  }, []);
}

function setMeta(selector: string, attr: "content" | "href", value: string) {
  const node = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (node) node.setAttribute(attr, value);
}

export function usePageMeta(title: string, description: string, path: string) {
  const cleanPath =
    path === "/"
      ? "/"
      : path === "/docs"
        ? "/docs/"
        : path.startsWith("/docs/")
          ? `${path.replace(/\/+$/, "")}/`
          : path;
  const url = `${SITE_URL}${cleanPath}`;
  useEffect(() => {
    const missing = path === "/404";
    document.title = title;
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[name="robots"]', "content", missing ? "noindex, follow" : "index, follow");
    if (missing) {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    } else {
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    }
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
  }, [title, description, url, path]);
}
