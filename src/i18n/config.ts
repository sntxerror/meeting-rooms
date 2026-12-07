export const LOCALES = ["en", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Tags for `Intl` and Astryx. British English keeps the 24-hour, day-first format. */
export const INTL_LOCALES: Record<Locale, string> = { en: "en-GB", ru: "ru-RU" };

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}
