/**
 * Horizontal geometry of the timeline, in pixels. Every day has the same width:
 * the workday is drawn to scale and the hours around it are compressed.
 */
import { WORKDAY_END, WORKDAY_START } from "@/domain/booking/booking.constants";
import { shiftDate, toMinutes } from "@/domain/booking/time";

export const HOUR_WIDTH = 176;
export const BEFORE_WORK_WIDTH = 160;
export const AFTER_WORK_WIDTH = 128;

const OPENING = toMinutes(WORKDAY_START);
const CLOSING = toMinutes(WORKDAY_END);
const MINUTES_PER_DAY = 24 * 60;

export const WORK_WIDTH = ((CLOSING - OPENING) / 60) * HOUR_WIDTH;
export const DAY_WIDTH = BEFORE_WORK_WIDTH + WORK_WIDTH + AFTER_WORK_WIDTH;

export const FOCUS_RATIO = 0.3;

const LEAD_WIDTH = 32;

const FETCH_DAYS_EACH_SIDE = 3;

export const PAST_DAYS = 7;
export const FUTURE_DAYS = 7;

export const EDGE_WIDTH = 200;

export function minutesToX(minutes: number): number {
  if (minutes < OPENING) return (minutes / OPENING) * BEFORE_WORK_WIDTH;
  if (minutes > CLOSING) {
    const progress = (minutes - CLOSING) / (MINUTES_PER_DAY - CLOSING);
    return BEFORE_WORK_WIDTH + WORK_WIDTH + progress * AFTER_WORK_WIDTH;
  }
  return BEFORE_WORK_WIDTH + ((minutes - OPENING) / 60) * HOUR_WIDTH;
}

/** Inverse of `minutesToX` for the working part; other positions are clamped to it. */
export function xToWorkMinutes(x: number): number {
  const minutes = OPENING + ((x - BEFORE_WORK_WIDTH) / HOUR_WIDTH) * 60;
  return Math.max(OPENING, Math.min(minutes, CLOSING));
}

export function widthBetween(start: string, end: string): number {
  return minutesToX(toMinutes(end)) - minutesToX(toMinutes(start));
}

export function getJumpPosition(
  dayLeft: number,
  viewportWidth: number,
  nowMinutes?: number,
): number {
  return nowMinutes === undefined
    ? dayLeft + BEFORE_WORK_WIDTH - LEAD_WIDTH
    : dayLeft + minutesToX(nowMinutes) - viewportWidth * FOCUS_RATIO;
}

export function windowAround(date: string): string[] {
  return Array.from({ length: FETCH_DAYS_EACH_SIDE * 2 + 1 }, (_, index) =>
    shiftDate(date, index - FETCH_DAYS_EACH_SIDE),
  );
}
