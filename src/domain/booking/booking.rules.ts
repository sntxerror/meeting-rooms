import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "./booking.constants";
import { BookingRuleCode } from "./booking.enums";
import type {
  BookingDraft,
  BookingRule,
  BookingValidationContext,
  BookingViolation,
} from "./booking.types";
import { isOverlapping, isValidDate, isValidTime, toMinutes } from "./time";

const duration = ({ start, end }: BookingDraft) => toMinutes(end) - toMinutes(start);

const isOutsideWorkday = (time: string) =>
  toMinutes(time) < toMinutes(WORKDAY_START) || toMinutes(time) > toMinutes(WORKDAY_END);

/** Checked first: the business rules below assume well-formed input. */
const formatRules: readonly BookingRule[] = [
  {
    code: BookingRuleCode.InvalidDate,
    field: "date",
    message: "Укажите дату",
    isViolated: ({ date }) => !isValidDate(date),
  },
  {
    code: BookingRuleCode.InvalidStart,
    field: "start",
    message: "Укажите время начала",
    isViolated: ({ start }) => !isValidTime(start),
  },
  {
    code: BookingRuleCode.InvalidEnd,
    field: "end",
    message: "Укажите время окончания",
    isViolated: ({ end }) => !isValidTime(end),
  },
];

const businessRules: readonly BookingRule[] = [
  {
    code: BookingRuleCode.StartOutsideWorkday,
    field: "start",
    message: `Начало должно быть в пределах ${WORKDAY_START}–${WORKDAY_END}`,
    isViolated: ({ start }) => isOutsideWorkday(start),
  },
  {
    code: BookingRuleCode.EndOutsideWorkday,
    field: "end",
    message: `Окончание должно быть в пределах ${WORKDAY_START}–${WORKDAY_END}`,
    isViolated: ({ end }) => isOutsideWorkday(end),
  },
  {
    code: BookingRuleCode.StartNotBeforeEnd,
    field: "end",
    message: "Окончание должно быть позже начала",
    isViolated: (draft) => duration(draft) <= 0,
  },
  {
    code: BookingRuleCode.TooShort,
    field: "end",
    message: `Минимальная длительность — ${MIN_DURATION_MINUTES} минут`,
    isViolated: (draft) => duration(draft) > 0 && duration(draft) < MIN_DURATION_MINUTES,
  },
  {
    code: BookingRuleCode.TooLong,
    field: "end",
    message: `Максимальная длительность — ${MAX_DURATION_MINUTES / 60} часа`,
    isViolated: (draft) => duration(draft) > MAX_DURATION_MINUTES,
  },
  {
    code: BookingRuleCode.InPast,
    field: "start",
    message: "Нельзя бронировать прошедшее время",
    isViolated: ({ date, start }, { now }) => new Date(`${date}T${start}`) < now,
  },
  {
    code: BookingRuleCode.Overlap,
    field: "start",
    message: "Это время пересекается с другой бронью",
    isViolated: (draft, { existing, editingId }) =>
      existing.some(
        (booking) =>
          booking.id !== editingId &&
          booking.date === draft.date &&
          isOverlapping(draft, booking),
      ),
  },
];

function applyRules(
  rules: readonly BookingRule[],
  draft: BookingDraft,
  context: BookingValidationContext,
): BookingViolation[] {
  return rules
    .filter((rule) => rule.isViolated(draft, context))
    .map(({ code, field, message }) => ({ code, field, message }));
}

/** Single source of truth for both the UI and the mock server. */
export function validateBooking(
  draft: BookingDraft,
  context: BookingValidationContext,
): BookingViolation[] {
  const formatViolations = applyRules(formatRules, draft, context);
  return formatViolations.length > 0
    ? formatViolations
    : applyRules(businessRules, draft, context);
}
