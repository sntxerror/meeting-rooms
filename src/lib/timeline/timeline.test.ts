import { getNeighbours } from "./neighbours";
import { describe, expect, it } from "vitest";
import { TODAY, TOMORROW } from "@/test/clock";
import { getDropTarget } from "./drop";
import { toExcerpt } from "./format";
import { datesIn, includeDate, rangeAround } from "./range";
import {
  BEFORE_WORK_WIDTH,
  DAY_WIDTH,
  getJumpPosition,
  HOUR_WIDTH,
  minutesToX,
  windowAround,
} from "./scale";

describe("scale", () => {
  it("draws the workday to scale and compresses the rest", () => {
    expect(minutesToX(0)).toBe(0);
    expect(minutesToX(9 * 60)).toBe(BEFORE_WORK_WIDTH);
    expect(minutesToX(10 * 60)).toBe(BEFORE_WORK_WIDTH + HOUR_WIDTH);
    expect(minutesToX(24 * 60)).toBe(DAY_WIDTH);
  });

  it("loads the days around the one in view", () => {
    const dates = windowAround(TODAY);

    expect(dates).toHaveLength(7);
    expect(dates[3]).toBe(TODAY);
    expect(dates[4]).toBe(TOMORROW);
  });
});

describe("day range", () => {
  const range = rangeAround(TODAY);

  it("reaches a week back and a week ahead", () => {
    expect(range).toEqual({ from: "2030-01-08", to: "2030-01-22" });
    expect(datesIn(range)).toHaveLength(15);
  });

  it("stays the same for a date it already holds", () => {
    expect(includeDate(range, "2030-01-22")).toBe(range);
  });

  it.each([
    ["a week earlier", "2030-01-07", { from: "2030-01-01", to: "2030-01-22" }],
    ["a week later", "2030-01-23", { from: "2030-01-08", to: "2030-01-29" }],
    ["around a distant date", "2030-06-15", { from: "2030-06-08", to: "2030-06-22" }],
  ])("extends or moves %s", (_name, date, expected) => {
    expect(includeDate(range, date)).toEqual(expected);
  });
});

describe("getNeighbours", () => {
  const at = (id: string, date: string, start: string) => ({
    id,
    date,
    start,
    end: "18:00",
  });
  const first = at("a", TODAY, "10:00");
  const second = at("b", TODAY, "14:00");
  const third = at("c", TOMORROW, "09:00");
  const all = [third, first, second];

  it("goes by time, across days", () => {
    expect(getNeighbours(all, second)).toEqual({ previous: first, next: third });
  });

  it("has nothing beyond the ends", () => {
    expect(getNeighbours(all, first).previous).toBeUndefined();
    expect(getNeighbours(all, third).next).toBeUndefined();
  });
});

describe("getJumpPosition", () => {
  const noon = 12 * 60;

  it.each([400, 1200])("puts now at 30%% of a %ipx viewport", (width) => {
    const left = getJumpPosition(DAY_WIDTH, width, noon);

    expect(DAY_WIDTH + minutesToX(noon) - left).toBeCloseTo(width * 0.3);
  });

  it("starts any other day just before opening time", () => {
    expect(getJumpPosition(DAY_WIDTH, 1200)).toBe(DAY_WIDTH + BEFORE_WORK_WIDTH - 32);
  });
});

describe("getDropTarget", () => {
  const booking = { date: TODAY, start: "10:00", end: "11:00", title: "Sync" };
  const dates = [TODAY, TOMORROW];
  const at = (hour: number, day = 0) =>
    day * DAY_WIDTH + BEFORE_WORK_WIDTH + (hour - 9) * HOUR_WIDTH;

  it.each([
    [at(13), "13:00", "14:00"],
    [at(13 + 7 / 60), "13:00", "14:00"],
    [at(13 + 8 / 60), "13:15", "14:15"],
  ])("snaps to 15 minutes", (left, start, end) => {
    expect(getDropTarget(booking, left, dates)).toEqual({ ...booking, start, end });
  });

  it("moves to another day", () => {
    expect(getDropTarget(booking, at(14, 1), dates)).toMatchObject({
      date: TOMORROW,
      start: "14:00",
    });
  });

  it.each([
    [at(6), "09:00", "10:00"],
    [at(18), "17:00", "18:00"],
    [-500, "09:00", "10:00"],
  ])("keeps the booking inside the workday", (left, start, end) => {
    expect(getDropTarget(booking, left, dates)).toMatchObject({ start, end });
  });

  it("stays on the grid when the duration is not a multiple of it", () => {
    const odd = { ...booking, start: "10:00", end: "10:40" };

    expect(getDropTarget(odd, at(18), dates)).toMatchObject({
      start: "17:15",
      end: "17:55",
    });
  });
});

describe("toExcerpt", () => {
  it("leaves short text alone and collapses whitespace", () => {
    expect(toExcerpt("  Blockers\n only. ")).toBe("Blockers only.");
    expect(toExcerpt(undefined)).toBe("");
  });

  it("cuts at a word boundary and drops trailing punctuation", () => {
    expect(toExcerpt("Pick a goal, then estimate", 15)).toBe("Pick a goal…");
  });

  it("does not split emoji", () => {
    expect(toExcerpt("🎉🎉🎉🎉", 2)).toBe("🎉🎉…");
  });
});
