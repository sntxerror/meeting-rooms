import { describe, expect, it } from "vitest";
import { NOW, TODAY, TOMORROW, YESTERDAY } from "@/test/clock";
import { BookingRuleCode as Code } from "./booking.enums";
import {
  isBookingLocked,
  isDateBookable,
  toFieldErrors,
  validateBooking,
} from "./booking.rules";
import type { Booking, BookingDraft } from "./booking.types";

const existing: Booking[] = [{ id: "a", date: TOMORROW, start: "11:00", end: "12:00" }];

function codes(
  start: string,
  end: string,
  { date = TOMORROW, now = NOW, editingId = undefined as string | undefined } = {},
) {
  return validateBooking({ date, start, end }, { now, existing, editingId }).map(
    ({ code }) => code,
  );
}

describe("input format", () => {
  it.each(["", "2030-1-5", "2030-02-30", "2030-13-01", "tomorrow"])(
    "rejects date %j",
    (date) => {
      expect(codes("09:00", "10:00", { date })).toEqual([Code.InvalidDate]);
    },
  );

  it.each(["", "9:00", "24:00", "10:60", "10:00:00"])("rejects time %j", (time) => {
    expect(codes(time, "10:00")).toEqual([Code.InvalidStart]);
    expect(codes("09:00", time)).toEqual([Code.InvalidEnd]);
  });

  it("reports every malformed field and skips the business rules", () => {
    expect(codes("", "", { date: "" })).toEqual([
      Code.InvalidDate,
      Code.InvalidStart,
      Code.InvalidEnd,
    ]);
  });
});

describe("rule 1: within the workday", () => {
  it.each([
    ["09:00", "09:30"],
    ["17:30", "18:00"],
    ["16:00", "18:00"],
  ])("allows %s–%s", (start, end) => {
    expect(codes(start, end)).toEqual([]);
  });

  it.each([
    ["08:59", "09:30", Code.StartOutsideWorkday],
    ["17:30", "18:01", Code.EndOutsideWorkday],
  ])("rejects %s–%s", (start, end, code) => {
    expect(codes(start, end)).toEqual([code]);
  });

  it("reports both ends when the whole range is outside", () => {
    expect(codes("07:00", "08:00")).toEqual([
      Code.StartOutsideWorkday,
      Code.EndOutsideWorkday,
    ]);
  });
});

describe("rule 2: start < end", () => {
  it.each([
    ["10:00", "10:00"],
    ["12:00", "11:00"],
    // Inside the existing booking: still no bogus overlap.
    ["11:30", "11:30"],
  ])("rejects %s–%s with that violation only", (start, end) => {
    expect(codes(start, end)).toEqual([Code.StartNotBeforeEnd]);
  });
});

describe("rules 3 and 4: duration between 30 minutes and 2 hours", () => {
  it.each([
    ["13:00", "13:29", [Code.TooShort]],
    ["13:00", "13:30", []],
    ["13:00", "15:00", []],
    ["13:00", "15:01", [Code.TooLong]],
  ])("%s–%s", (start, end, expected) => {
    expect(codes(start, end)).toEqual(expected);
  });
});

describe("rule 5: no overlaps (existing 11:00–12:00)", () => {
  it.each([
    ["identical", "11:00", "12:00"],
    ["overlapping its start", "10:30", "11:30"],
    ["overlapping its end", "11:30", "12:30"],
    ["inside it", "11:15", "11:45"],
    ["around it", "10:30", "12:30"],
    ["one minute into it", "10:00", "11:01"],
  ])("rejects a range %s", (_name, start, end) => {
    expect(codes(start, end)).toEqual([Code.Overlap]);
  });

  it.each([
    ["10:00", "11:00"],
    ["12:00", "13:00"],
  ])("allows touching boundaries: %s–%s", (start, end) => {
    expect(codes(start, end)).toEqual([]);
  });

  it("ignores bookings on other dates", () => {
    expect(codes("11:00", "12:00", { date: "2030-01-17" })).toEqual([]);
  });
});

describe("rule 6: no booking in the past", () => {
  it("rejects any time on a past date", () => {
    expect(codes("17:00", "18:00", { date: YESTERDAY })).toEqual([Code.InPast]);
  });

  it.each([
    ["11:30", "12:30", [Code.InPast]],
    ["11:59", "12:59", [Code.InPast]],
    ["12:00", "13:00", []],
    ["12:01", "13:00", []],
  ])("today at 12:00: %s–%s", (start, end, expected) => {
    expect(codes(start, end, { date: TODAY })).toEqual(expected);
  });

  it("treats a slot as past once its first minute is under way", () => {
    const now = new Date("2030-01-15T12:00:01");
    expect(codes("12:00", "13:00", { date: TODAY, now })).toEqual([Code.InPast]);
  });
});

describe("rule 7: editing does not conflict with itself", () => {
  it("allows keeping or extending its own time", () => {
    expect(codes("11:00", "12:00", { editingId: "a" })).toEqual([]);
    expect(codes("11:00", "12:30", { editingId: "a" })).toEqual([]);
  });

  it("still conflicts with other bookings", () => {
    expect(codes("11:00", "12:00", { editingId: "other" })).toEqual([Code.Overlap]);
  });
});

describe("isBookingLocked", () => {
  it.each([
    ["a past date", YESTERDAY, "17:00", true],
    ["one that already started today", TODAY, "11:00", true],
    ["one starting right now", TODAY, "12:00", false],
    ["one later today", TODAY, "15:00", false],
    ["a future date", TOMORROW, "09:00", false],
  ])("%s", (_name, date, start, expected) => {
    expect(isBookingLocked({ date, start }, NOW)).toBe(expected);
  });
});

describe("isDateBookable", () => {
  it.each([
    [YESTERDAY, "2030-01-15T12:00", false],
    [TOMORROW, "2030-01-15T23:00", true],
    [TODAY, "2030-01-15T17:30", true],
    [TODAY, "2030-01-15T17:31", false],
    ["", "2030-01-15T12:00", false],
  ])("%j at %s → %s", (date, now, expected) => {
    expect(isDateBookable(date, new Date(now))).toBe(expected);
  });
});

describe("toFieldErrors", () => {
  it("keeps the first message of each field", () => {
    const draft: BookingDraft = { date: TOMORROW, start: "08:00", end: "18:30" };
    const violations = validateBooking(draft, { now: NOW, existing });

    expect(toFieldErrors(violations)).toEqual({
      start: "Start must be within 09:00–18:00",
      end: "End must be within 09:00–18:00",
    });
  });
});
