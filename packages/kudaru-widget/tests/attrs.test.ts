import { describe, expect, it } from "vitest";
import { parseAttrs, parseLang, parseLimit, parseTheme } from "../src/attrs";

describe("parseAttrs", () => {
  it("returns null without a key", () => {
    const el = document.createElement("div");
    expect(parseAttrs(el)).toBeNull();
  });

  it("reads key and defaults", () => {
    const el = document.createElement("div");
    el.setAttribute("data-kudaru-widget", "PARTNER_KEY_123");
    expect(parseAttrs(el)).toEqual({
      key: "PARTNER_KEY_123",
      lang: "ru",
      theme: "light",
      limit: 6,
      defaultDestination: "",
    });
  });

  it("reads optional attributes", () => {
    const el = document.createElement("div");
    el.setAttribute("data-kudaru-widget", "abc");
    el.setAttribute("data-lang", "en");
    el.setAttribute("data-theme", "dark");
    el.setAttribute("data-limit", "12");
    el.setAttribute("data-default-destination", "Turkey");
    expect(parseAttrs(el)).toEqual({
      key: "abc",
      lang: "en",
      theme: "dark",
      limit: 12,
      defaultDestination: "Turkey",
    });
  });

  it("clamps limit", () => {
    expect(parseLimit("0")).toBe(1);
    expect(parseLimit("99")).toBe(20);
    expect(parseLimit("nope")).toBe(6);
  });

  it("falls back lang/theme", () => {
    expect(parseLang("de")).toBe("ru");
    expect(parseTheme("neon")).toBe("light");
  });
});
