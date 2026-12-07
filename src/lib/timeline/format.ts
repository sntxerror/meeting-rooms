import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

const createDayFormat = (locale: Locale) =>
  new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    weekday: "short",
    day: "numeric",
    month: "long",
  });

const dayFormats: Record<Locale, Intl.DateTimeFormat> = {
  en: createDayFormat("en"),
  ru: createDayFormat("ru"),
};

export function formatDay(date: string, locale: Locale): string {
  return dayFormats[locale].format(new Date(`${date}T00:00`));
}

export function formatDuration(minutes: number, locale: Locale): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours && format(messages[locale].hours, { hours }),
    rest && format(messages[locale].minutes, { minutes: rest }),
  ]
    .filter(Boolean)
    .join(" ");
}

export function getUntitled(locale: Locale): string {
  return messages[locale].untitled;
}

/**
 * One-line preview of a description, cut at a word boundary with an ellipsis.
 * Counts code points, so emoji are never split.
 */
export function toExcerpt(text: string | undefined, maxLength = 80): string {
  const characters = Array.from((text ?? "").replace(/\s+/g, " ").trim());
  if (characters.length <= maxLength) return characters.join("");

  const cut = characters.slice(0, maxLength).join("");
  const lastSpace = cut.lastIndexOf(" ");
  const words = lastSpace > cut.length / 2 ? cut.slice(0, lastSpace) : cut;
  return `${words.replace(/[\s.,;:!?—–-]+$/, "")}…`;
}
