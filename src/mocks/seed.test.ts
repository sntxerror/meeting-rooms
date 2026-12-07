import { describe, expect, it } from "vitest";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import { isBookingLocked, validateBooking } from "@/domain/booking/booking.rules";
import { FREE_DAY, NOW, TODAY } from "@/test/clock";
import { createSeedBookings } from "./seed";

describe("seed data", () => {
  const seed = createSeedBookings(NOW);

  it("obeys every rule except the one about the past", () => {
    for (const { id, ...draft } of seed) {
      const violations = validateBooking(draft, {
        now: NOW,
        existing: seed,
        editingId: id,
      }).filter(({ code }) => code !== BookingRuleCode.InPast);

      expect(violations, id).toEqual([]);
    }
  });

  it("still has something editable late in the evening", () => {
    const evening = new Date("2030-01-15T23:00");
    const editable = createSeedBookings(evening).filter(
      (booking) => !isBookingLocked(booking, evening),
    );

    expect(editable.map(({ id }) => id)).toEqual(
      expect.arrayContaining(["seed-standup", "seed-demo"]),
    );
    expect(editable.every(({ date }) => date > TODAY)).toBe(true);
  });

  it("covers days around today and leaves one free", () => {
    const dates = new Set(seed.map(({ date }) => date));

    expect(dates.size).toBeGreaterThanOrEqual(7);
    expect(dates.has(FREE_DAY)).toBe(false);
  });

  it("has an untitled example, but not today", () => {
    const untitled = seed.filter(({ title }) => !title);

    expect(untitled.length).toBeGreaterThan(0);
    expect(untitled.map(({ date }) => date)).not.toContain(TODAY);
  });

  it("has unique ids", () => {
    expect(new Set(seed.map(({ id }) => id)).size).toBe(seed.length);
  });
});
