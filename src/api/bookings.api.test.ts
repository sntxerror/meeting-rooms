import { http, HttpResponse } from "msw/http";
import { describe, expect, it } from "vitest";
import { server } from "@/mocks/node";
import { TODAY, FREE_DAY, freezeClock } from "@/test/clock";
import { bookingsApi } from "./bookings.api";

freezeClock();

const respondWith = (response: () => Response) =>
  server.use(http.get("*/api/bookings", response));

describe("bookingsApi", () => {
  it("runs a create, update, delete round trip", async () => {
    const created = await bookingsApi.create({
      date: FREE_DAY,
      start: "10:00",
      end: "11:00",
      title: "Sync",
    });
    await bookingsApi.update(created.id, { end: "11:30" });
    expect(await bookingsApi.list(FREE_DAY)).toEqual([{ ...created, end: "11:30" }]);

    await expect(bookingsApi.remove(created.id)).resolves.toBeUndefined();
    expect(await bookingsApi.list(FREE_DAY)).toEqual([]);
  });

  it("clears a title passed as undefined, and keeps one not passed", async () => {
    await bookingsApi.update("seed-wrapup", { title: "Draft" });

    const kept = await bookingsApi.update("seed-wrapup", { start: "17:00" });
    expect(kept.title).toBe("Draft");

    const cleared = await bookingsApi.update("seed-wrapup", { title: undefined });
    expect(cleared).not.toHaveProperty("title");
  });

  it("stores a description and clears it when passed as undefined", async () => {
    const saved = await bookingsApi.update("seed-wrapup", {
      description: "  Agenda  ",
    });
    expect(saved.description).toBe("Agenda");

    const cleared = await bookingsApi.update("seed-wrapup", {
      description: undefined,
    });
    expect(cleared).not.toHaveProperty("description");
  });

  it("exposes status and violations of a conflict", async () => {
    const taken = { date: TODAY, start: "17:30", end: "18:00", title: "Sync" };

    await expect(bookingsApi.create(taken)).rejects.toMatchObject({
      name: "ApiError",
      status: 409,
      isConflict: true,
      violations: [expect.objectContaining({ code: "OVERLAP" })],
    });
  });

  it.each([
    [
      "an error without a JSON body",
      () => new HttpResponse("Bad gateway", { status: 502 }),
      { status: 502, message: "Server error (502)", violations: [] },
    ],
    [
      "a success that is not JSON",
      () => new HttpResponse("<html>", { status: 200 }),
      { status: 200, message: "Invalid response from the server" },
    ],
    [
      "a network failure",
      () => HttpResponse.error(),
      { status: 0, message: "Cannot reach the server" },
    ],
  ])("turns %s into an ApiError", async (_name, response, expected) => {
    respondWith(response);

    await expect(bookingsApi.list(TODAY)).rejects.toMatchObject({
      name: "ApiError",
      ...expected,
    });
  });

  it("keeps an abort distinguishable from a failure", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(bookingsApi.list(TODAY, controller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});
