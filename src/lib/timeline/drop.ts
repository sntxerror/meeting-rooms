import type { BookingEdge } from "@/domain/booking/booking.enums";
import { resizeRange, snapStart } from "@/domain/booking/booking.rules";
import type { BookingDraft } from "@/domain/booking/booking.types";
import { toMinutes, toTime } from "@/domain/booking/time";
import { DAY_WIDTH, widthBetween, xToWorkMinutes } from "./scale";

export function getDropTarget(
  booking: BookingDraft,
  left: number,
  dates: readonly string[],
): BookingDraft {
  const duration = toMinutes(booking.end) - toMinutes(booking.start);
  const width = widthBetween(booking.start, booking.end);
  // The middle of the block picks the day, so it can hang over a day boundary.
  const index = Math.max(
    0,
    Math.min(Math.floor((left + width / 2) / DAY_WIDTH), dates.length - 1),
  );
  const start = snapStart(xToWorkMinutes(left - index * DAY_WIDTH), duration);

  return {
    ...booking,
    date: dates[index] ?? booking.date,
    start: toTime(start),
    end: toTime(start + duration),
  };
}

export function getResizeTarget(
  booking: BookingDraft,
  edge: BookingEdge,
  x: number,
): BookingDraft {
  return { ...booking, ...resizeRange(booking, edge, xToWorkMinutes(x)) };
}
