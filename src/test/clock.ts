import { afterEach, beforeEach, vi } from "vitest";
import { db } from "@/mocks/db";

/** Local noon on the day most tests treat as "today". */
export const NOW = new Date("2030-01-15T12:00");
export const TODAY = "2030-01-15";
export const YESTERDAY = "2030-01-14";
export const TOMORROW = "2030-01-16";
/** A future date without seeded bookings. */
export const FREE_DAY = "2030-01-17";

/** Freezes only `Date`, so timers and promises keep working. Re-seeds the store. */
export function freezeClock() {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    db.reset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
}
