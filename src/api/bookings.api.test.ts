import { describe, expect, it } from "vitest";
import { toISODate } from "@/domain/booking/time";
import { bookingsApi } from "./bookings.api";

describe("bookingsApi against the mock server", () => {
  it("lists today's seeded bookings in start order", async () => {
    const bookings = await bookingsApi.list(toISODate(new Date()));

    expect(bookings.map(({ start }) => start)).toEqual(["10:00", "11:00", "17:30"]);
  });

  it("reports a missing booking as an ApiError", async () => {
    await expect(bookingsApi.remove("nope")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
    });
  });
});
