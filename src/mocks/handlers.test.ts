import { describe, expect, it } from "vitest";
import { TODAY, FREE_DAY, freezeClock, YESTERDAY } from "@/test/clock";
import { mockScenarios } from "./scenarios";

async function call(method: string, path: string, body?: unknown) {
  const response = await fetch(`/api/bookings${path}`, {
    method,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

const draft = { date: FREE_DAY, start: "10:00", end: "11:00", title: "Sync" };
const list = async (date: string) => (await call("GET", `?date=${date}`)).body;
const codesOf = (body: { violations: { code: string }[] }) =>
  body.violations.map(({ code }) => code);

// At the frozen noon: "seed-past" and today's morning bookings have started,
// "seed-wrapup" (today 17:30) has not.
freezeClock();

describe("GET /api/bookings", () => {
  it("returns the bookings of one date, sorted by start", async () => {
    await call("POST", "", { ...draft, start: "14:00", end: "15:00" });
    await call("POST", "", draft);

    expect((await list(FREE_DAY)).map((b: { start: string }) => b.start)).toEqual([
      "10:00",
      "14:00",
    ]);
  });

  it("returns an empty list for a free date", async () => {
    expect(await list(FREE_DAY)).toEqual([]);
  });

  it.each(["", "?date=", "?date=garbage", "?date=2030-02-30"])(
    "rejects query %j with 400",
    async (query) => {
      expect((await call("GET", query)).status).toBe(400);
    },
  );
});

describe("POST /api/bookings", () => {
  it("creates a booking, trims the title and assigns its own id", async () => {
    const { status, body } = await call("POST", "", {
      ...draft,
      id: "mine",
      title: "  Sync  ",
    });

    expect(status).toBe(201);
    expect(body).toMatchObject({ ...draft, title: "Sync" });
    expect(body.id).not.toBe("mine");
    expect(await list(FREE_DAY)).toEqual([body]);
  });

  it("omits a blank title", async () => {
    const { body } = await call("POST", "", { ...draft, title: "   " });

    expect(body).not.toHaveProperty("title");
  });

  it.each(["not json", "[]", "null", '"text"'])(
    "rejects body %s with 400",
    async (raw) => {
      expect((await call("POST", "", raw)).status).toBe(400);
    },
  );

  it("reports missing and wrongly typed fields with 422", async () => {
    const { status, body } = await call("POST", "", { start: 600 });

    expect(status).toBe(422);
    expect(codesOf(body)).toEqual(["INVALID_DATE", "INVALID_START", "INVALID_END"]);
  });

  it("answers 409 with an English message for a pure overlap", async () => {
    await call("POST", "", draft);
    const { status, body } = await call("POST", "", draft);

    expect(status).toBe(409);
    expect(body.message).toBe("This time overlaps another booking");
    expect(await list(FREE_DAY)).toHaveLength(1);
  });

  it("answers 422 when an overlap comes with other violations", async () => {
    await call("POST", "", draft);
    const { status, body } = await call("POST", "", { ...draft, end: "13:00" });

    expect(status).toBe(422);
    expect(codesOf(body)).toEqual(["TOO_LONG", "OVERLAP"]);
  });

  it("refuses past time", async () => {
    const { status, body } = await call("POST", "", { ...draft, date: YESTERDAY });

    expect(status).toBe(422);
    expect(codesOf(body)).toEqual(["IN_PAST"]);
  });
});

describe("PATCH /api/bookings/:id", () => {
  it("updates only the fields sent", async () => {
    const { status, body } = await call("PATCH", "/seed-wrapup", { title: "Wrap-up" });

    expect(status).toBe(200);
    expect(body).toMatchObject({ start: "17:30", end: "18:00", title: "Wrap-up" });
  });

  it("does not let a booking conflict with itself, and ignores a new id", async () => {
    const patch = { start: "17:00", id: "other" };
    const { status, body } = await call("PATCH", "/seed-wrapup", patch);

    expect(status).toBe(200);
    expect(body.id).toBe("seed-wrapup");
  });

  it("moves a booking to another date", async () => {
    await call("PATCH", "/seed-wrapup", { date: FREE_DAY });

    expect(await list(FREE_DAY)).toHaveLength(1);
    expect(await list(TODAY)).toHaveLength(2);
  });

  it("answers 409 on overlap and keeps the stored booking", async () => {
    await call("POST", "", { ...draft, date: TODAY, start: "16:00", end: "17:00" });
    const { status } = await call("PATCH", "/seed-wrapup", { start: "16:30" });

    expect(status).toBe(409);
    expect((await list(TODAY)).at(-1)).toMatchObject({ start: "17:30" });
  });

  it("refuses to move a booking into the past", async () => {
    const { body } = await call("PATCH", "/seed-wrapup", { date: YESTERDAY });

    expect(codesOf(body)).toEqual(["IN_PAST"]);
  });

  it.each(["seed-past", "seed-planning", "seed-review"])(
    "refuses to change %s, which has started, even to move it later",
    async (id) => {
      const { status, body } = await call("PATCH", `/${id}`, { date: FREE_DAY });

      expect(status).toBe(422);
      expect(codesOf(body)).toEqual(["BOOKING_LOCKED"]);
      expect(await list(FREE_DAY)).toEqual([]);
    },
  );

  it("answers 404 for an unknown id and 400 for a bad body", async () => {
    expect((await call("PATCH", "/nope", {})).status).toBe(404);
    expect((await call("PATCH", "/seed-wrapup", "oops")).status).toBe(400);
  });
});

describe("DELETE /api/bookings/:id", () => {
  it("deletes an upcoming booking once", async () => {
    expect((await call("DELETE", "/seed-wrapup")).status).toBe(204);
    expect((await call("DELETE", "/seed-wrapup")).status).toBe(404);
  });

  it.each(["seed-past", "seed-planning"])("refuses to delete %s", async (id) => {
    const { status, body } = await call("DELETE", `/${id}`);

    expect(status).toBe(422);
    expect(body.message).toBe("Past bookings cannot be changed");
    expect((await call("DELETE", `/${id}`)).status).toBe(422);
  });
});

describe("rule 8: conflict the UI could not predict", () => {
  it("returns 409 once and exposes the competing booking", async () => {
    mockScenarios.conflictOnNextWrite();

    expect((await call("POST", "", draft)).status).toBe(409);
    expect(await list(FREE_DAY)).toEqual([
      expect.objectContaining({ title: "Booked by another user" }),
    ]);

    const retry = { ...draft, start: "11:00", end: "12:00" };
    expect((await call("POST", "", retry)).status).toBe(201);
  });

  it("is not used up by an invalid request", async () => {
    mockScenarios.conflictOnNextWrite();
    await call("POST", "", { ...draft, end: "10:10" });

    expect((await call("POST", "", draft)).status).toBe(409);
  });

  it("applies to moving a booking, but not to editing in place", async () => {
    mockScenarios.conflictOnNextWrite();

    const rename = await call("PATCH", "/seed-wrapup", { title: "Same time" });
    const move = await call("PATCH", "/seed-wrapup", { date: FREE_DAY });

    expect(rename.status).toBe(200);
    expect(move.status).toBe(409);
  });
});

// At the frozen noon, "seed-review" (11:00–13:00) is in progress.
describe("POST /api/bookings/:id/end", () => {
  it("shortens a meeting in progress to the current time and keeps it", async () => {
    const { status, body } = await call("POST", "/seed-review/end");

    expect(status).toBe(200);
    expect(body).toMatchObject({ start: "11:00", end: "12:00", title: "Design review" });
    expect(await list(TODAY)).toContainEqual(body);
  });

  it("frees the rest of the time for others", async () => {
    await call("POST", "/seed-review/end");

    const next = { ...draft, date: TODAY, start: "12:00", end: "13:00" };
    expect((await call("POST", "", next)).status).toBe(201);
  });

  it.each([
    ["a finished one", "seed-planning"],
    ["an upcoming one", "seed-wrapup"],
  ])("refuses %s", async (_name, id) => {
    const { status, body } = await call("POST", `/${id}/end`);

    expect(status).toBe(422);
    expect(body.violations).toEqual([expect.objectContaining({ code: "NOT_ONGOING" })]);
  });

  it("answers 404 for an unknown booking", async () => {
    expect((await call("POST", "/nope/end")).status).toBe(404);
  });
});
