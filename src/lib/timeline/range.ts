import { diffDays, shiftDate } from "@/domain/booking/time";
import { FUTURE_DAYS, PAST_DAYS } from "./scale";

export type DayRange = {
  from: string;
  to: string;
};

export function rangeAround(date: string): DayRange {
  return { from: shiftDate(date, -PAST_DAYS), to: shiftDate(date, FUTURE_DAYS) };
}

/**
 * A range that contains `date`: unchanged if it already does, one step longer if
 * the date is just beyond an end, and a fresh range around a distant date, so the
 * track never grows by more than one step at once.
 */
export function includeDate(range: DayRange, date: string): DayRange {
  const { from, to } = range;
  if (date >= from && date <= to) return range;
  if (date < from && diffDays(date, from) <= PAST_DAYS) {
    return { from: shiftDate(from, -PAST_DAYS), to };
  }
  if (date > to && diffDays(to, date) <= FUTURE_DAYS) {
    return { from, to: shiftDate(to, FUTURE_DAYS) };
  }
  return rangeAround(date);
}

export function datesIn({ from, to }: DayRange): string[] {
  return Array.from({ length: diffDays(from, to) + 1 }, (_, index) =>
    shiftDate(from, index),
  );
}
