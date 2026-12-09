import { parseAttrs } from "./attrs";
import { createClient, resolveApiBase } from "./api";
import { mountWidget } from "./render";

const READY_ATTR = "data-kudaru-ready";

function isHost(node: Node): node is HTMLElement {
  return node instanceof HTMLElement && node.hasAttribute("data-kudaru-widget");
}

export function mountOne(host: HTMLElement, apiBase?: string): void {
  if (host.getAttribute(READY_ATTR) === "1") return;
  const attrs = parseAttrs(host);
  if (!attrs) return;
  host.setAttribute(READY_ATTR, "1");
  try {
    const client = createClient(apiBase || resolveApiBase());
    mountWidget(host, attrs, client);
  } catch {
    host.removeAttribute(READY_ATTR);
    try {
      const shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
      const p = document.createElement("p");
      p.textContent = "Kudaru widget failed to start.";
      shadow.appendChild(p);
    } catch {
      /* never throw into the host page */
    }
  }
}

export function init(root: ParentNode | Document = document, apiBase?: string): void {
  try {
    const scope: ParentNode = root || document;
    if (scope instanceof HTMLElement && isHost(scope)) {
      mountOne(scope, apiBase);
    }
    const list = scope.querySelectorAll("[data-kudaru-widget]");
    for (let i = 0; i < list.length; i += 1) {
      const node = list[i];
      if (node instanceof HTMLElement) mountOne(node, apiBase);
    }
  } catch {
    /* swallow */
  }
}

export function observe(apiBase?: string): void {
  try {
    if (typeof MutationObserver === "undefined" || !document.documentElement) return;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (isHost(node)) mountOne(node, apiBase);
          else if (node instanceof HTMLElement) init(node, apiBase);
        });
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  } catch {
    /* swallow */
  }
}
