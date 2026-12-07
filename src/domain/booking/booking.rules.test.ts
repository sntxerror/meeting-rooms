import { describe, expect, it } from "vitest";
import { BookingRuleCode } from "./booking.enums";
import { validateBooking } from "./booking.rules";
import type { Booking, BookingDraft } from "./booking.types";

const existing: Booking[] = [
  { id: "a", date: "2030-01-15", start: "10:00", end: "11:00" },
];
const context = { now: new Date("2030-01-15T08:00"), existing };

const codes = (draft: Partial<BookingDraft>, editingId?: string) =>
  validateBooking(
    { date: "2030-01-15", start: "11:00", end: "12:00", ...draft },
    { ...context, editingId },
  ).map(({ code }) => code);

/** Smoke tests; the full rule matrix comes with the business-logic work. */
describe("validateBooking", () => {
  it("allows touching boundaries", () => {
    expect(codes({})).toEqual([]);
  });

  it("rejects an overlap", () => {
    expect(codes({ start: "10:30", end: "11:30" })).toEqual([BookingRuleCode.Overlap]);
  });

  it("does not let an edited booking conflict with itself", () => {
    expect(codes({ start: "10:00", end: "11:30" }, "a")).toEqual([]);
  });
});
