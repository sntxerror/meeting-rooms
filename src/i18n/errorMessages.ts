import type { ApiError } from "@/api/errors";
import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "@/domain/booking/booking.constants";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import type { BookingViolation } from "@/domain/booking/booking.types";

/** Russian UI text per rule. `Record` makes a missing translation a type error. */
export const violationMessages: Record<BookingRuleCode, string> = {
  [BookingRuleCode.InvalidDate]: "Укажите дату",
  [BookingRuleCode.InvalidStart]: "Укажите время начала",
  [BookingRuleCode.InvalidEnd]: "Укажите время окончания",
  [BookingRuleCode.StartOutsideWorkday]: `Начало должно быть в пределах ${WORKDAY_START}–${WORKDAY_END}`,
  [BookingRuleCode.EndOutsideWorkday]: `Окончание должно быть в пределах ${WORKDAY_START}–${WORKDAY_END}`,
  [BookingRuleCode.StartNotBeforeEnd]: "Окончание должно быть позже начала",
  [BookingRuleCode.TooShort]: `Минимальная длительность — ${MIN_DURATION_MINUTES} минут`,
  [BookingRuleCode.TooLong]: `Максимальная длительность — ${MAX_DURATION_MINUTES / 60} часа`,
  [BookingRuleCode.InPast]: "Нельзя бронировать прошедшее время",
  [BookingRuleCode.Overlap]: "Это время пересекается с другой бронью",
  [BookingRuleCode.Locked]: "Прошедшие брони нельзя изменить",
};

/** Run client-side or server violations through this before showing them. */
export function localizeViolations(
  violations: readonly BookingViolation[],
): BookingViolation[] {
  return violations.map((violation) => ({
    ...violation,
    // A real server may send a code this build does not know yet.
    message: violationMessages[violation.code] ?? violation.message,
  }));
}

/** For failures that carry no violation code. */
function statusMessage(status: number): string {
  if (status === 0) return "Не удалось связаться с сервером";
  if (status < 400) return "Некорректный ответ сервера";
  if (status === 404) return "Бронь не найдена";
  if (status === 409) return violationMessages[BookingRuleCode.Overlap];
  return `Ошибка сервера (${status})`;
}

/** Banner text for a failed request: by violation code, else by HTTP status. */
export function getErrorMessage({ status, violations }: ApiError): string {
  const code = violations[0]?.code;
  return (code && violationMessages[code]) || statusMessage(status);
}
