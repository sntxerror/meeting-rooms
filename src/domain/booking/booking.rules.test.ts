import { toMinutes } from "./time";
import { describe, expect, it } from "vitest";
import { NOW, TODAY, TOMORROW, YESTERDAY } from "@/test/clock";
import { BookingEdge, BookingRuleCode as Code, RoomState } from "./booking.enums";
import {
  findFreeSlot,
  getEarlyEnd,
  getEndOptions,
  getRoomStatus,
  getStartOptions,
  isBookingLocked,
  isBookingOngoing,
  isDateBookable,
  resizeRange,
  moveStart,
  snapStart,
  suggestNewBooking,
  suggestSlot,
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
  return validateBooking(
    { date, start, end, title: "Sync" },
    { now, existing, editingId },
  ).map(({ code }) => code);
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
    const draft: BookingDraft = {
      date: TOMORROW,
      start: "08:00",
      end: "18:30",
      title: "Sync",
    };
    const violations = validateBooking(draft, { now: NOW, existing });

    expect(toFieldErrors(violations)).toEqual({
      start: "Start must be within 09:00–18:00",
      end: "End must be within 09:00–18:00",
    });
  });
});

describe("snapStart", () => {
  it.each([
    [10 * 60 + 7, 60, 10 * 60],
    [10 * 60 + 8, 60, 10 * 60 + 15],
    [8 * 60, 60, 9 * 60],
    [20 * 60, 60, 17 * 60],
  ])("%i for %i minutes → %i", (minutes, duration, expected) => {
    expect(snapStart(minutes, duration)).toBe(expected);
  });
});

describe("suggestSlot and findFreeSlot", () => {
  const context = { now: NOW, existing };

  it("offers an hour, shortened to fit before the next booking", () => {
    expect(suggestSlot(TOMORROW, 13 * 60, context)).toEqual({
      start: "13:00",
      end: "14:00",
    });
    expect(suggestSlot(TOMORROW, 10 * 60 + 30, context)).toEqual({
      start: "10:30",
      end: "11:00",
    });
  });

  it.each([
    ["a gap under 30 minutes", TOMORROW, 10 * 60 + 45],
    ["a taken time", TOMORROW, 11 * 60 + 15],
    ["a past time", TODAY, 10 * 60],
  ])("offers nothing at %s", (_name, date, start) => {
    expect(suggestSlot(date, start, context)).toBeNull();
  });

  it("finds the first slot still open", () => {
    expect(findFreeSlot(TODAY, context)).toEqual({ start: "12:00", end: "13:00" });
    expect(findFreeSlot(YESTERDAY, context)).toBeNull();
  });
});

describe("getRoomStatus", () => {
  const bookings: Booking[] = [
    { id: "a", date: TODAY, start: "11:30", end: "12:30" },
    { id: "b", date: TODAY, start: "12:30", end: "13:00" },
    { id: "c", date: TODAY, start: "15:00", end: "16:00" },
  ];
  const at = (time: string) => getRoomStatus(new Date(`${TODAY}T${time}`), bookings);

  it("is busy until the end of back-to-back bookings", () => {
    expect(at("12:00")).toEqual({ state: RoomState.Busy, until: "13:00" });
  });

  it("is free until the next booking, or until closing", () => {
    expect(at("14:00")).toEqual({ state: RoomState.Free, until: "15:00" });
    expect(at("16:00")).toEqual({ state: RoomState.Free, until: "18:00" });
  });

  it.each(["08:59", "18:00"])("is closed at %s", (time) => {
    expect(at(time)).toEqual({ state: RoomState.Closed });
  });
});

describe("time dropdowns (existing 11:00–12:00 tomorrow, now 12:00 today)", () => {
  const context = { now: NOW, existing };
  const open = (options: { time: string; isAvailable: boolean }[]) =>
    options.filter(({ isAvailable }) => isAvailable).map(({ time }) => time);
  const times = (options: { time: string }[]) => options.map(({ time }) => time);

  it("lists starts every 15 minutes from opening to the last possible one", () => {
    const options = times(getStartOptions(TOMORROW, context));

    expect(options.slice(0, 3)).toEqual(["09:00", "09:15", "09:30"]);
    expect(options.at(-1)).toBe("17:30");
  });

  it("disables starts that clash with a booking", () => {
    const available = open(getStartOptions(TOMORROW, context));

    expect(available).toContain("10:30");
    expect(available).not.toContain("10:45");
    expect(available).not.toContain("11:45");
    expect(available).toContain("12:00");
  });

  it("disables past starts today", () => {
    expect(open(getStartOptions(TODAY, context))[0]).toBe("12:00");
  });

  it("lists ends from 30 minutes to 2 hours after the start", () => {
    const options = times(getEndOptions(TOMORROW, "13:00", context));

    expect(options[0]).toBe("13:30");
    expect(options.at(-1)).toBe("15:00");
  });

  it("stops at closing time and keeps ends on the grid", () => {
    expect(times(getEndOptions(TOMORROW, "17:10", context))).toEqual(["17:45", "18:00"]);
  });

  it("disables ends that run into the next booking", () => {
    expect(open(getEndOptions(TOMORROW, "10:00", context))).toEqual([
      "10:30",
      "10:45",
      "11:00",
    ]);
  });

  it.each([
    ["keeps the duration", "13:00", { start: "13:00", end: "14:30" }],
    ["shortens before a booking", "10:00", { start: "10:00", end: "11:00" }],
    ["stops at closing time", "17:00", { start: "17:00", end: "18:00" }],
  ])("moving the start %s", (_name, start, expected) => {
    const range = { start: "14:00", end: "15:30" };

    expect(moveStart(TOMORROW, range, start, context)).toEqual(expected);
  });
});

describe("ending a meeting early", () => {
  const meeting = { date: TODAY, start: "11:00", end: "13:00" };
  const at = (time: string) => new Date(`${TODAY}T${time}`);

  it.each([
    ["10:59", false],
    ["11:00:30", true],
    ["12:59", true],
    ["13:00", false],
  ])("is in progress at %s: %s", (time, expected) => {
    expect(isBookingOngoing(meeting, at(time))).toBe(expected);
  });

  it("ends at the current minute", () => {
    expect(getEarlyEnd(meeting, at("12:07:45"))).toBe("12:07");
  });

  it("keeps at least a minute when cancelled right away", () => {
    expect(getEarlyEnd(meeting, at("11:00:30"))).toBe("11:01");
  });
});

describe("resizing", () => {
  const range = { start: "12:00", end: "13:00" };

  it.each([
    [BookingEdge.End, "13:37", "12:00", "13:30"],
    [BookingEdge.End, "17:00", "12:00", "14:00"],
    [BookingEdge.End, "11:00", "12:00", "12:30"],
    [BookingEdge.Start, "11:23", "11:30", "13:00"],
    [BookingEdge.Start, "09:00", "11:00", "13:00"],
    [BookingEdge.Start, "14:00", "12:30", "13:00"],
  ])("moves the %s edge to %s: %s–%s", (edge, to, start, end) => {
    expect(resizeRange(range, edge, toMinutes(to))).toEqual({ start, end });
  });

  it("stays within the workday", () => {
    const first = { start: "09:30", end: "10:00" };
    const last = { start: "17:00", end: "17:30" };

    expect(resizeRange(first, BookingEdge.Start, 0).start).toBe("09:00");
    expect(resizeRange(last, BookingEdge.End, 24 * 60).end).toBe("18:00");
  });
});

describe("suggestNewBooking", () => {
  const none = () => [];
  const at = (time: string) => new Date(`${TODAY}T${time}`);

  it("keeps a coming day that is on screen", () => {
    expect(suggestNewBooking("2030-02-01", at("12:00"), none)).toEqual({
      date: "2030-02-01",
      slot: { start: "09:00", end: "10:00" },
    });
  });

  it.each([TODAY, "2030-01-02"])("gives today when looking at %s", (date) => {
    expect(suggestNewBooking(date, at("12:00"), none)).toMatchObject({ date: TODAY });
  });

  it("gives tomorrow once today is over", () => {
    expect(suggestNewBooking(TODAY, at("18:30"), none)).toEqual({
      date: TOMORROW,
      slot: { start: "09:00", end: "10:00" },
    });
  });
});
