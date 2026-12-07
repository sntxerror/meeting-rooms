import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPreferredLocale, saveLocale } from "./preference";

const setBrowserLanguage = (tag: string) =>
  vi.spyOn(navigator, "language", "get").mockReturnValue(tag);

describe("getPreferredLocale", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["ru", "ru"],
    ["ru-RU", "ru"],
    ["RU-by", "ru"],
    ["en-US", "en"],
    ["de-DE", "en"],
    ["uk-UA", "en"],
    ["", "en"],
  ])("opens a %j browser in %s", (tag, locale) => {
    setBrowserLanguage(tag);

    expect(getPreferredLocale()).toBe(locale);
  });

  it("prefers the language chosen before", () => {
    setBrowserLanguage("en-US");
    saveLocale("ru");

    expect(getPreferredLocale()).toBe("ru");
  });
});
