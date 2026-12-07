import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { describe, expect, it } from "vitest";
import { server } from "@/mocks/node";
import { TODAY, FREE_DAY, freezeClock } from "@/test/clock";
import { useBookings } from "./useBookings";

freezeClock();

const renderBookings = () =>
  renderHook(({ date }) => useBookings(date), { initialProps: { date: TODAY } });

describe("useBookings", () => {
  it("goes from loading to the list, and to empty on a free date", async () => {
    const { result, rerender } = renderBookings();
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.bookings).toHaveLength(3));

    rerender({ date: FREE_DAY });
    // Yesterday's data must not flash under the new date.
    expect(result.current).toMatchObject({ isLoading: true, bookings: [] });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toMatchObject({ bookings: [], error: null });
  });

  it("keeps the list on screen while refreshing", async () => {
    const { result } = renderBookings();
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => result.current.reload());

    expect(result.current).toMatchObject({ isLoading: false, isRefreshing: true });
    expect(result.current.bookings).toHaveLength(3);
    await waitFor(() => expect(result.current.isRefreshing).toBe(false));
  });

  it("reports an error and recovers on retry", async () => {
    server.use(
      http.get("*/api/bookings", () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    );
    const { result } = renderBookings();
    await waitFor(() => expect(result.current.error).toMatchObject({ status: 500 }));

    act(() => result.current.reload());
    expect(result.current).toMatchObject({ isLoading: true, error: null });

    await waitFor(() => expect(result.current.bookings).toHaveLength(3));
  });
});
