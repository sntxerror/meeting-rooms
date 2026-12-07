import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "./booking.constants";
import { BookingRuleCode } from "./booking.enums";
import type {
  Booking,
  BookingDraft,
  BookingFieldErrors,
  BookingRule,
  BookingValidationContext,
  BookingViolation,
} from "./booking.types";
import { isOverlapping, isValidDate, isValidTime, toMinutes, toTime } from "./time";

const duration = ({ start, end }: BookingDraft) => toMinutes(end) - toMinutes(start);

const isOutsideWorkday = (time: string) =>
  toMinutes(time) < toMinutes(WORKDAY_START) || toMinutes(time) > toMinutes(WORKDAY_END);

/** Local time. A slot starting exactly now has not started yet. */
const hasStarted = (date: string, time: string, now: Date) =>
  new Date(`${date}T${time}`) < now;

/** Checked first: the business rules below assume well-formed input. */
const formatRules: readonly BookingRule[] = [
  {
    code: BookingRuleCode.InvalidDate,
    field: "date",
    message: "Enter a valid date",
    isViolated: ({ date }) => !isValidDate(date),
  },
  {
    code: BookingRuleCode.InvalidStart,
    field: "start",
    message: "Enter a valid start time",
    isViolated: ({ start }) => !isValidTime(start),
  },
  {
    code: BookingRuleCode.InvalidEnd,
    field: "end",
    message: "Enter a valid end time",
    isViolated: ({ end }) => !isValidTime(end),
  },
];

const businessRules: readonly BookingRule[] = [
  {
    code: BookingRuleCode.StartOutsideWorkday,
    field: "start",
    message: `Start must be within ${WORKDAY_START}–${WORKDAY_END}`,
    isViolated: ({ start }) => isOutsideWorkday(start),
  },
  {
    code: BookingRuleCode.EndOutsideWorkday,
    field: "end",
    message: `End must be within ${WORKDAY_START}–${WORKDAY_END}`,
    isViolated: ({ end }) => isOutsideWorkday(end),
  },
  {
    code: BookingRuleCode.StartNotBeforeEnd,
    field: "end",
    message: "End must be later than start",
    isViolated: (draft) => duration(draft) <= 0,
  },
  {
    code: BookingRuleCode.TooShort,
    field: "end",
    message: `Minimum duration is ${MIN_DURATION_MINUTES} minutes`,
    isViolated: (draft) => duration(draft) > 0 && duration(draft) < MIN_DURATION_MINUTES,
  },
  {
    code: BookingRuleCode.TooLong,
    field: "end",
    message: `Maximum duration is ${MAX_DURATION_MINUTES / 60} hours`,
    isViolated: (draft) => duration(draft) > MAX_DURATION_MINUTES,
  },
  {
    code: BookingRuleCode.InPast,
    field: "start",
    message: "Cannot book time in the past",
    isViolated: ({ date, start }, { now }) => hasStarted(date, start, now),
  },
  {
    code: BookingRuleCode.Overlap,
    field: "start",
    message: "This time overlaps another booking",
    // An empty or reversed range is reported by StartNotBeforeEnd alone.
    isViolated: (draft, { existing, editingId }) =>
      duration(draft) > 0 &&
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

export function toFieldErrors(
  violations: readonly BookingViolation[],
): BookingFieldErrors {
  const errors: BookingFieldErrors = {};
  for (const { field, message } of violations) errors[field] ??= message;
  return errors;
}

/** A booking that has started can be neither edited nor deleted. */
export function isBookingLocked(
  booking: Pick<Booking, "date" | "start">,
  now: Date,
): boolean {
  return hasStarted(booking.date, booking.start, now);
}

export const lockedViolation: BookingViolation = {
  code: BookingRuleCode.Locked,
  field: "date",
  message: "Past bookings cannot be changed",
};

/**
 * Whether the day still has time for a new booking, ignoring existing ones.
 * False for past dates, and for today once the last possible start has passed.
 */
export function isDateBookable(date: string, now: Date): boolean {
  const latestStart = toTime(toMinutes(WORKDAY_END) - MIN_DURATION_MINUTES);
  return isValidDate(date) && !hasStarted(date, latestStart, now);
}
