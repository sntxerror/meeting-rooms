import { describe, expect, it } from "vitest";
import { addDays, isValidDate, toISODate, toMinutes, toTime } from "./time";

describe("time helpers", () => {
  it("converts between minutes and HH:mm", () => {
    expect(toMinutes("09:05")).toBe(545);
    expect(toTime(545)).toBe("09:05");
  });

  it("uses the local calendar date at both ends of a day", () => {
    expect(toISODate(new Date(2030, 0, 15, 0, 0))).toBe("2030-01-15");
    expect(toISODate(new Date(2030, 0, 15, 23, 59))).toBe("2030-01-15");
  });

  it("moves across month and year boundaries", () => {
    expect(toISODate(addDays(new Date(2030, 0, 1), -1))).toBe("2029-12-31");
  });

  it("knows leap days", () => {
    expect(isValidDate("2028-02-29")).toBe(true);
    expect(isValidDate("2030-02-29")).toBe(false);
  });
});
