import { describe, expect, it, vi } from "vitest";
import { mountWidget } from "../src/render";
import { isAllowedTourUrl } from "../src/dom";
import type { WidgetClient } from "../src/api";
import type { WidgetAttrs } from "../src/types";

function attrs(over: Partial<WidgetAttrs> = {}): WidgetAttrs {
  return {
    key: "PARTNER_KEY_123",
    lang: "ru",
    theme: "light",
    limit: 4,
    defaultDestination: "Турция",
    ...over,
  };
}

describe("isAllowedTourUrl", () => {
  it("allows only same-origin /tours/ paths", () => {
    expect(isAllowedTourUrl("https://kuda.ru/tours/1?utm_source=widget", "https://kuda.ru")).toBe(
      true,
    );
    expect(isAllowedTourUrl("https://evil.example/tours/1", "https://kuda.ru")).toBe(false);
    expect(isAllowedTourUrl("javascript:alert(1)", "https://kuda.ru")).toBe(false);
  });
});

describe("mountWidget", () => {
  it("renders form text via textContent and cards without innerHTML of API data", async () => {
    const client: WidgetClient = {
      config: vi.fn().mockResolvedValue({
        partner: { name: "Demo", key: "PARTNER_KEY_123" },
        theme: "light",
        limit: 4,
        siteUrl: "https://kuda.ru",
        defaults: { nightsFrom: 7, nightsTo: 14, adults: 2, currency: "RUB" },
      }),
      departures: vi.fn().mockResolvedValue({ items: [{ id: 1, name: "Казань" }] }),
      countries: vi.fn().mockResolvedValue({ items: [{ id: 2, name: "Турция" }] }),
      search: vi.fn().mockResolvedValue({
        items: [
          {
            id: 99,
            title: "<img src=x onerror=alert(1)>",
            destination: "Antalya",
            nights: 7,
            price: 50000,
            currency: "RUB",
            photo: "https://cdn.example/h.jpg",
            url: "https://kuda.ru/tours/99?utm_source=widget&utm_medium=PARTNER_KEY_123",
          },
        ],
        total: 1,
        status: "complete",
        searchId: 1,
        hasMore: false,
      }),
    };

    const host = document.createElement("div");
    document.body.appendChild(host);
    mountWidget(host, attrs(), client);

    expect(host.shadowRoot).toBeTruthy();
    await vi.waitFor(() => {
      expect(client.departures).toHaveBeenCalled();
      expect(client.countries).toHaveBeenCalled();
    });

    const title = host.shadowRoot!.querySelector(".title");
    expect(title?.textContent).toBe("Поиск туров");
    expect(title?.innerHTML).toBe("Поиск туров");

    const btn = host.shadowRoot!.querySelector(".btn") as HTMLButtonElement;
    btn.click();
    await vi.waitFor(() => {
      expect(host.shadowRoot!.querySelector(".card-title")?.textContent).toBe(
        "<img src=x onerror=alert(1)>",
      );
    });
    const cardTitle = host.shadowRoot!.querySelector(".card-title")!;
    expect(cardTitle.querySelector("img")).toBeNull();
    const link = host.shadowRoot!.querySelector("a.card") as HTMLAnchorElement;
    expect(link.target).toBe("_blank");
    expect(link.rel).toContain("noopener");
    expect(link.href).toContain("https://kuda.ru/tours/99");
  });
});
