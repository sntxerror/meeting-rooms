import type { ApiError } from "@/api/errors";
import { apiMessages } from "@/api/messages";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import { getViolationMessage } from "@/domain/booking/booking.messages";
import type { BookingViolation } from "@/domain/booking/booking.types";
import type { Locale } from "./config";
import { format } from "./messages";

export function localizeViolations(
  violations: readonly BookingViolation[],
  locale: Locale,
): BookingViolation[] {
  return violations.map((violation) => ({
    ...violation,
    // A real server may send a code this build does not know yet.
    message: getViolationMessage(violation.code, locale) ?? violation.message,
  }));
}

function statusMessage(status: number, locale: Locale): string {
  const messages = apiMessages[locale];
  if (status === 0) return messages.unreachable;
  if (status < 400) return messages.invalidResponse;
  if (status === 404) return messages.bookingNotFound;
  if (status === 409) return getViolationMessage(BookingRuleCode.Overlap, locale)!;
  return format(messages.serverError, { status });
}

export function getErrorMessage(
  { status, violations }: ApiError,
  locale: Locale,
): string {
  const code = violations[0]?.code;
  return (code && getViolationMessage(code, locale)) || statusMessage(status, locale);
}
