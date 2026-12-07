import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

const STORAGE_KEY = "mrooms.locale";

// Storage may be blocked, e.g. in a private window.
export function saveLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {}
}

function readSavedLocale(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The saved choice, else the browser's primary language. Languages further down
 * its list do not count.
 */
export function getPreferredLocale(): Locale {
  const saved = readSavedLocale();
  if (isLocale(saved)) return saved;
  const [primary] = navigator.language.toLowerCase().split("-");
  return isLocale(primary) ? primary : DEFAULT_LOCALE;
}
