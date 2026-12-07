import {
  DEFAULT_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  SNAP_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "./booking.constants";
import { BookingEdge, BookingRuleCode, RoomState } from "./booking.enums";
import type {
  Booking,
  BookingDraft,
  BookingFieldErrors,
  BookingRule,
  BookingValidationContext,
  BookingViolation,
  RoomStatus,
  TimeOption,
  TimeRange,
} from "./booking.types";
import {
  isOverlapping,
  isValidDate,
  isValidTime,
  minutesOfDay,
  shiftDate,
  toISODate,
  toMinutes,
  toTime,
} from "./time";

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

type TimedBooking = Pick<Booking, "date" | "start" | "end">;

export function isBookingLocked(
  booking: Pick<Booking, "date" | "start">,
  now: Date,
): boolean {
  return hasStarted(booking.date, booking.start, now);
}

export function isBookingOngoing(booking: TimedBooking, now: Date): boolean {
  return (
    isBookingLocked(booking, now) && new Date(`${booking.date}T${booking.end}`) > now
  );
}

/**
 * The new end of a meeting cancelled at `now`: the current minute, and at least
 * one minute after the start so that the booking stays on record.
 */
export function getEarlyEnd(booking: Pick<Booking, "start">, now: Date): string {
  return toTime(Math.max(minutesOfDay(now), toMinutes(booking.start) + 1));
}

export const notOngoingViolation: BookingViolation = {
  code: BookingRuleCode.NotOngoing,
  field: "date",
  message: "Only a meeting in progress can be cancelled",
};

export const lockedViolation: BookingViolation = {
  code: BookingRuleCode.Locked,
  field: "date",
  message: "Past bookings cannot be changed",
};

export function isDateBookable(date: string, now: Date): boolean {
  const latestStart = toTime(toMinutes(WORKDAY_END) - MIN_DURATION_MINUTES);
  return isValidDate(date) && !hasStarted(date, latestStart, now);
}

export function snapStart(minutes: number, durationMinutes: number): number {
  const opening = toMinutes(WORKDAY_START);
  const latest =
    Math.floor((toMinutes(WORKDAY_END) - durationMinutes) / SNAP_MINUTES) * SNAP_MINUTES;
  const snapped = Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
  return Math.max(opening, Math.min(snapped, latest));
}

/**
 * The range after one edge is moved to `minutes`: snapped to the grid and kept
 * within the duration limits and the workday. Overlaps and the past are left to
 * `validateBooking`, so the user can be told why.
 */
export function resizeRange(
  range: TimeRange,
  edge: BookingEdge,
  minutes: number,
): TimeRange {
  const snapped = Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
  const clamp = (min: number, max: number) =>
    toTime(Math.max(min, Math.min(snapped, max)));

  if (edge === BookingEdge.Start) {
    const end = toMinutes(range.end);
    const earliest = Math.max(toMinutes(WORKDAY_START), end - MAX_DURATION_MINUTES);
    return { start: clamp(earliest, end - MIN_DURATION_MINUTES), end: range.end };
  }
  const start = toMinutes(range.start);
  const latest = Math.min(toMinutes(WORKDAY_END), start + MAX_DURATION_MINUTES);
  return { start: range.start, end: clamp(start + MIN_DURATION_MINUTES, latest) };
}

export function suggestSlot(
  date: string,
  startMinutes: number,
  { now, existing }: BookingValidationContext,
): TimeRange | null {
  const limits = existing
    .filter((booking) => booking.date === date)
    .map((booking) => toMinutes(booking.start))
    .filter((start) => start > startMinutes);
  const end = Math.min(
    startMinutes + DEFAULT_DURATION_MINUTES,
    toMinutes(WORKDAY_END),
    ...limits,
  );
  const slot = { start: toTime(startMinutes), end: toTime(end) };
  const violations = validateBooking({ date, ...slot }, { now, existing });
  return violations.length === 0 ? slot : null;
}

export function findFreeSlot(
  date: string,
  context: BookingValidationContext,
): TimeRange | null {
  const latest = toMinutes(WORKDAY_END) - MIN_DURATION_MINUTES;
  for (let start = toMinutes(WORKDAY_START); start <= latest; start += SNAP_MINUTES) {
    const slot = suggestSlot(date, start, context);
    if (slot) return slot;
  }
  return null;
}

/**
 * Day and time to start a new booking from while `date` is on screen. A coming
 * day is kept; today or a past one gives today, or tomorrow once today has no
 * room. `slot` is `null` if no time is free there either.
 */
export function suggestNewBooking(
  date: string,
  now: Date,
  bookingsOn: (date: string) => readonly Booking[],
): { date: string; slot: TimeRange | null } {
  const today = toISODate(now);
  const candidates = date > today ? [date] : [today, shiftDate(today, 1)];
  for (const candidate of candidates) {
    const slot = findFreeSlot(candidate, { now, existing: bookingsOn(candidate) });
    if (slot) return { date: candidate, slot };
  }
  return { date: candidates.at(-1)!, slot: null };
}

export function getRoomStatus(now: Date, bookings: readonly Booking[]): RoomStatus {
  const minutes = minutesOfDay(now);
  if (minutes < toMinutes(WORKDAY_START) || minutes >= toMinutes(WORKDAY_END)) {
    return { state: RoomState.Closed };
  }

  const today = bookings
    .filter((booking) => booking.date === toISODate(now))
    .sort((a, b) => a.start.localeCompare(b.start));
  const current = today.find(
    ({ start, end }) => toMinutes(start) <= minutes && minutes < toMinutes(end),
  );

  if (!current) {
    const next = today.find(({ start }) => toMinutes(start) > minutes);
    return { state: RoomState.Free, until: next?.start ?? WORKDAY_END };
  }

  // Back-to-back bookings keep the room busy past the end of the current one.
  let until = current.end;
  for (const { start, end } of today) {
    if (start === until) until = end;
  }
  return { state: RoomState.Busy, until };
}

function gridTimes(first: number, last: number): string[] {
  const times: string[] = [];
  const aligned = Math.ceil(first / SNAP_MINUTES) * SNAP_MINUTES;
  for (let minutes = aligned; minutes <= last; minutes += SNAP_MINUTES) {
    times.push(toTime(minutes));
  }
  return times;
}

export function getStartOptions(
  date: string,
  context: BookingValidationContext,
): TimeOption[] {
  const latest = toMinutes(WORKDAY_END) - MIN_DURATION_MINUTES;
  return gridTimes(toMinutes(WORKDAY_START), latest).map((start) => {
    const end = toTime(toMinutes(start) + MIN_DURATION_MINUTES);
    const violations = validateBooking({ date, start, end }, context);
    return { time: start, isAvailable: violations.length === 0 };
  });
}

export function getEndOptions(
  date: string,
  start: string,
  context: BookingValidationContext,
): TimeOption[] {
  const opening = toMinutes(WORKDAY_START);
  const closing = toMinutes(WORKDAY_END);
  const isKnown = isValidTime(start);
  const from = isKnown ? toMinutes(start) : opening;
  const first = Math.max(from, opening) + MIN_DURATION_MINUTES;
  const last = isKnown ? Math.min(from + MAX_DURATION_MINUTES, closing) : closing;

  return gridTimes(first, last).map((end) => ({
    time: end,
    isAvailable: validateBooking({ date, start, end }, context).length === 0,
  }));
}

export function moveStart(
  date: string,
  range: TimeRange,
  start: string,
  context: BookingValidationContext,
): TimeRange {
  const length = toMinutes(range.end) - toMinutes(range.start);
  const duration =
    length >= MIN_DURATION_MINUTES && length <= MAX_DURATION_MINUTES
      ? length
      : DEFAULT_DURATION_MINUTES;
  const wanted = toTime(Math.min(toMinutes(start) + duration, toMinutes(WORKDAY_END)));
  const fitting = getEndOptions(date, start, context)
    .filter(({ time, isAvailable }) => isAvailable && time <= wanted)
    .at(-1);

  return { start, end: fitting?.time ?? wanted };
}
