import type { NamedItem, PartnerConfig, TourItem, WidgetAttrs } from "./types";
import { WidgetApiError, type WidgetClient } from "./api";
import { t, type Dict } from "./i18n";
import { CSS } from "./styles";
import { clear, el, formatPrice, isAllowedTourUrl, isoDateOffset, setText } from "./dom";

function fillSelect(select: HTMLSelectElement, items: NamedItem[], placeholder: string, selectedId?: number): void {
  clear(select);
  select.appendChild(el("option", { value: "" }, [placeholder]));
  for (const item of items) {
    const opt = el("option", { value: String(item.id) }, [item.name]);
    if (selectedId !== undefined && item.id === selectedId) opt.selected = true;
    select.appendChild(opt);
  }
}

function matchDestination(items: NamedItem[], needle: string): NamedItem | undefined {
  if (!needle) return undefined;
  const n = needle.trim().toLowerCase();
  return (
    items.find((i) => String(i.id) === n) ||
    items.find((i) => i.name.toLowerCase() === n) ||
    items.find((i) => i.name.toLowerCase().includes(n))
  );
}

function kazans(items: NamedItem[]): NamedItem | undefined {
  return items.find((i) => /казань|kazan/i.test(i.name));
}

function messageForError(err: unknown, dict: Dict): string {
  if (err instanceof WidgetApiError) {
    if (err.code === "unknown_key" || err.code === "invalid_key") return dict.invalidKey;
    if (err.code === "disabled_key") return dict.disabledKey;
    if (err.code === "origin_denied") return dict.originDenied;
    if (err.message) return err.message;
  }
  return dict.error;
}

function renderCard(item: TourItem, dict: Dict, siteUrl: string): HTMLElement {
  const href = isAllowedTourUrl(item.url, siteUrl) ? item.url : "";
  const card = el("a", {
    class: "card",
    href: href || undefined,
    target: href ? "_blank" : undefined,
    rel: href ? "noopener noreferrer" : undefined,
  });
  if (!href) {
    card.addEventListener("click", (e) => e.preventDefault());
  }

  if (item.photo && /^https?:\/\//i.test(item.photo)) {
    const img = el("img", { class: "photo", alt: "" });
    img.src = item.photo;
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => {
      img.replaceWith(el("div", { class: "photo-fallback" }));
    });
    card.appendChild(img);
  } else {
    card.appendChild(el("div", { class: "photo-fallback" }));
  }

  const title = el("p", { class: "card-title" });
  setText(title, item.title || "");
  const meta = el("p", { class: "meta" });
  const bits = [item.destination, item.nights ? dict.nights(item.nights) : ""].filter(Boolean);
  setText(meta, bits.join(" · "));
  const price = el("div", { class: "price" });
  if (item.price != null) setText(price, `${dict.from} ${formatPrice(item.price, item.currency || "RUB")}`);
  const details = el("span", { class: "details" });
  setText(details, dict.details);

  const body = el("div", { class: "body" }, [title, meta, price, details]);
  card.appendChild(body);
  return card;
}

export interface MountHandle {
  destroy: () => void;
}

export function mountWidget(
  host: HTMLElement,
  attrs: WidgetAttrs,
  client: WidgetClient,
): MountHandle {
  const shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
  clear(shadow);

  const style = document.createElement("style");
  style.textContent = CSS;
  shadow.appendChild(style);

  const dict = t(attrs.lang);
  const wrap = el("div", { class: `wrap theme-${attrs.theme}` });
  const title = el("h2", { class: "title" });
  setText(title, dict.title);
  wrap.appendChild(el("div", { class: "head" }, [title]));

  const departureSelect = el("select", { id: "dep" });
  const countrySelect = el("select", { id: "dst" });
  const dateFrom = el("input", { type: "date", value: isoDateOffset(14) });
  const dateTo = el("input", { type: "date", value: isoDateOffset(21) });
  const nightsFrom = el("input", { type: "number", min: "1", max: "28", value: "7" });
  const nightsTo = el("input", { type: "number", min: "1", max: "28", value: "14" });
  const adults = el("select");
  for (let i = 1; i <= 6; i += 1) {
    const opt = el("option", { value: String(i) }, [String(i)]);
    if (i === 2) opt.selected = true;
    adults.appendChild(opt);
  }
  const budget = el("input", {
    type: "number",
    min: "0",
    step: "1000",
    placeholder: dict.budgetPlaceholder,
  });
  const submit = el("button", { class: "btn", type: "button" });
  setText(submit, dict.search);

  const label = (text: string, control: HTMLElement) => {
    const l = el("label");
    setText(l, text);
    return el("div", { class: "field" }, [l, control]);
  };

  const form = el("form", { class: "form" }, [
    label(dict.departure, departureSelect),
    label(dict.destination, countrySelect),
    el("div", { class: "field field-dates" }, [
      el("label", {}, [dict.dateFrom]),
      el("div", { class: "row" }, [dateFrom, dateTo]),
    ]),
    el("div", { class: "field field-nights" }, [
      el("label", {}, [dict.nightsFrom]),
      el("div", { class: "row" }, [nightsFrom, nightsTo]),
    ]),
    label(dict.adults, adults),
    label(dict.budget, budget),
    el("div", { class: "field field-submit" }, [submit]),
  ]);
  form.addEventListener("submit", (e) => e.preventDefault());
  wrap.appendChild(form);

  const status = el("div", { class: "status" });
  const results = el("div", { class: "results" });
  const more = el("button", { class: "btn btn-more", type: "button" });
  setText(more, dict.more);
  more.hidden = true;
  wrap.appendChild(status);
  wrap.appendChild(results);
  wrap.appendChild(more);
  shadow.appendChild(wrap);

  let config: PartnerConfig | null = null;
  let searchId: number | null = null;
  let offset = 0;
  let aborted = false;
  const limit = attrs.limit;

  const setStatus = (text: string, isError = false) => {
    status.className = isError ? "status error" : "status";
    setText(status, text);
  };

  const setBusy = (busy: boolean) => {
    submit.disabled = busy;
    more.disabled = busy;
  };

  async function loadCountries(departureId: number): Promise<void> {
    fillSelect(countrySelect, [], dict.loadingList);
    try {
      const data = await client.countries(attrs.key, departureId);
      const items = data.items || [];
      const matched = matchDestination(items, attrs.defaultDestination);
      fillSelect(countrySelect, items, dict.select, matched?.id);
    } catch {
      fillSelect(countrySelect, [], dict.select);
    }
  }

  async function runSearch(reset: boolean): Promise<void> {
    if (!config) return;
    const departureId = Number(departureSelect.value);
    const countryId = Number(countrySelect.value);
    if (!departureId || !countryId) {
      setStatus(dict.error, true);
      return;
    }
    if (reset) {
      searchId = null;
      offset = 0;
      clear(results);
      more.hidden = true;
    }
    setBusy(true);
    setStatus(dict.loading);
    try {
      const payload = await client.search({
        key: attrs.key,
        lang: attrs.lang,
        departureId,
        countryId,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        nightsFrom: nightsFrom.value,
        nightsTo: nightsTo.value,
        adults: adults.value,
        priceTo: budget.value || undefined,
        limit,
        offset,
        searchId: searchId ?? undefined,
      });
      searchId = payload.searchId;
      const items = Array.isArray(payload.items) ? payload.items : [];
      for (const item of items) {
        results.appendChild(renderCard(item, dict, config.siteUrl));
      }
      offset += items.length;
      more.hidden = !payload.hasMore;
      if (results.childElementCount === 0) setStatus(dict.empty);
      else setStatus("");
    } catch (err) {
      setStatus(messageForError(err, dict), true);
    } finally {
      setBusy(false);
    }
  }

  submit.addEventListener("click", () => {
    void runSearch(true);
  });
  more.addEventListener("click", () => {
    void runSearch(false);
  });
  departureSelect.addEventListener("change", () => {
    const id = Number(departureSelect.value);
    if (id) void loadCountries(id);
  });

  void (async () => {
    try {
      config = await client.config(attrs.key, attrs.lang);
      if (aborted) return;
      wrap.className = `wrap theme-${attrs.theme || config.theme || "light"}`;
      nightsFrom.value = String(config.defaults.nightsFrom);
      nightsTo.value = String(config.defaults.nightsTo);
      adults.value = String(config.defaults.adults);
      const deps = await client.departures(attrs.key);
      if (aborted) return;
      const depItems = deps.items || [];
      const kazan = kazans(depItems);
      fillSelect(departureSelect, depItems, dict.select, kazan?.id);
      const depId = Number(departureSelect.value);
      if (depId) await loadCountries(depId);
    } catch (err) {
      if (!aborted) setStatus(messageForError(err, dict), true);
    }
  })();

  return {
    destroy() {
      aborted = true;
    },
  };
}
