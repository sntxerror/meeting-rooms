import { afterEach, beforeEach, vi } from "vitest";
import { db } from "@/mocks/db";
import { NOW } from "./clock.constants";

export * from "./clock.constants";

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
