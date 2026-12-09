import { afterEach, describe, expect, it, vi } from "vitest";
import { createClient, resolveApiBase, WidgetApiError } from "../src/api";

describe("resolveApiBase", () => {
  it("derives origin from the script URL", () => {
    expect(resolveApiBase("https://kuda.ru/widget/v1/kudaru-widget.js")).toBe(
      "https://kuda.ru/api/widget/v1",
    );
  });

  it("falls back to kuda.ru", () => {
    expect(resolveApiBase("")).toBe("https://kuda.ru/api/widget/v1");
  });
});

describe("createClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls config with the partner key", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ partner: { name: "Demo", key: "k" }, theme: "light", limit: 8 }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const client = createClient("https://kuda.ru/api/widget/v1");
    const cfg = await client.config("PARTNER_KEY_123", "ru");
    expect(cfg.partner.key).toBe("k");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("/config?");
    expect(url).toContain("key=PARTNER_KEY_123");
  });

  it("throws WidgetApiError on 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: "Unknown partner key", code: "unknown_key" }),
      }),
    );
    const client = createClient("https://kuda.ru/api/widget/v1");
    await expect(client.config("bad", "ru")).rejects.toMatchObject({
      name: "WidgetApiError",
      code: "unknown_key",
      status: 401,
    } satisfies Partial<WidgetApiError>);
  });
});
