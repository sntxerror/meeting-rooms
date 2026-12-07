import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { defineMessages, format } from "@/i18n/messages";
import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "./booking.constants";
import type { BookingRuleCode } from "./booking.enums";
import en from "./en.json";
import ru from "./ru.json";

// `Record` makes a rule without a translation a type error.
const catalog: Record<Locale, Record<BookingRuleCode, string>> = defineMessages({
  en,
  ru,
});

const amount = (value: number, unit: "hour" | "minute", locale: Locale) =>
  new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "unit",
    unit,
    unitDisplay: "long",
  }).format(value);

/** `undefined` for a code this build does not know. */
export function getViolationMessage(
  code: BookingRuleCode,
  locale: Locale,
): string | undefined {
  const template: string | undefined = catalog[locale][code];
  return (
    template &&
    format(template, {
      from: WORKDAY_START,
      to: WORKDAY_END,
      minDuration: amount(MIN_DURATION_MINUTES, "minute", locale),
      maxDuration: amount(MAX_DURATION_MINUTES / 60, "hour", locale),
    })
  );
}
