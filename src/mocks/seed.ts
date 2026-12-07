import type { Booking } from "@/domain/booking/booking.types";
import { addDays, toISODate } from "@/domain/booking/time";

/**
 * Demo data relative to "now", so it never goes stale. Edge cases covered:
 * - touching boundaries (10:00–11:00 and 11:00–13:00) are not a conflict;
 * - maximum duration (2 h) and minimum duration (30 min);
 * - a booking ending exactly at the end of the workday, without a title;
 * - a booking on a past date, where creation is not allowed.
 */
export function createSeedBookings(now: Date = new Date()): Booking[] {
  const yesterday = toISODate(addDays(now, -1));
  const today = toISODate(now);

  return [
    {
      id: "seed-past",
      date: yesterday,
      start: "15:00",
      end: "16:00",
      title: "Ретроспектива",
    },
    {
      id: "seed-planning",
      date: today,
      start: "10:00",
      end: "11:00",
      title: "Планирование спринта",
    },
    {
      id: "seed-review",
      date: today,
      start: "11:00",
      end: "13:00",
      title: "Дизайн-ревью",
    },
    { id: "seed-untitled", date: today, start: "17:30", end: "18:00" },
  ];
}
