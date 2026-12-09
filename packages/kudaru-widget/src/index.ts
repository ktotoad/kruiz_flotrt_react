import type { WidgetApi } from "./types";
import { init, observe } from "./init";

function safeInit(root?: ParentNode | Document): void {
  try {
    init(root);
  } catch {
    /* never throw into the host page */
  }
}

const api: WidgetApi = {
  version: "1.0.0",
  init: safeInit,
};

function boot(): void {
  safeInit(document);
  observe();
}

const existing = typeof window !== "undefined" ? window.KudaruWidget : undefined;
const instance: WidgetApi = existing && existing.version ? existing : api;

if (instance === api && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}

export default instance;
