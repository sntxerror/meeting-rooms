import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { describe, expect, it } from "vitest";
import { server } from "@/mocks/node";
import { FREE_DAY, TODAY, TOMORROW, YESTERDAY, freezeClock } from "@/test/clock";
import { useBookingDays } from "./useBookingDays";

freezeClock();

const render = (dates: string[]) =>
  renderHook((props) => useBookingDays(props.dates), { initialProps: { dates } });

function spyOnRequests() {
  const requested: string[] = [];
  server.use(
    http.get("*/api/bookings", ({ request }) => {
      requested.push(new URL(request.url).searchParams.get("date") ?? "");
    }),
  );
  return requested;
}

describe("useBookingDays", () => {
  it("loads every date", async () => {
    const { result } = render([TODAY, FREE_DAY]);

    expect(result.current.days[TODAY]?.isLoading).toBe(true);
    await waitFor(() => expect(result.current.days[TODAY]?.bookings).toHaveLength(3));
    await waitFor(() => expect(result.current.days[FREE_DAY]?.isLoading).toBe(false));
    expect(result.current.days[FREE_DAY]?.bookings).toEqual([]);
  });

  it("requests only the dates that are new to the list", async () => {
    const requested = spyOnRequests();
    const { result, rerender } = render([YESTERDAY, TODAY]);
    await waitFor(() => expect(result.current.days[TODAY]?.isLoading).toBe(false));
    await waitFor(() => expect(result.current.days[YESTERDAY]?.isLoading).toBe(false));

    rerender({ dates: [TODAY, TOMORROW] });
    await waitFor(() => expect(result.current.days[TOMORROW]?.isLoading).toBe(false));

    expect(requested).toEqual([YESTERDAY, TODAY, TOMORROW]);
  });

  it("reports a failed date and shows loading again on retry", async () => {
    server.use(
      http.get("*/api/bookings", () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    );
    const { result } = render([TODAY]);
    await waitFor(() => expect(result.current.days[TODAY]?.error?.status).toBe(500));

    act(() => result.current.reload());

    expect(result.current.days[TODAY]?.isLoading).toBe(true);
    await waitFor(() => expect(result.current.days[TODAY]?.bookings).toHaveLength(3));
  });

  it("previews a move across days until the next reload", async () => {
    const { result } = render([TODAY, FREE_DAY]);
    await waitFor(() => expect(result.current.days[FREE_DAY]?.isLoading).toBe(false));
    await waitFor(() => expect(result.current.days[TODAY]?.isLoading).toBe(false));
    const moved = result.current.days[TODAY]!.bookings.at(-1)!;

    act(() => result.current.preview({ ...moved, date: FREE_DAY }));

    expect(result.current.days[TODAY]?.bookings).toHaveLength(2);
    expect(result.current.days[FREE_DAY]?.bookings).toHaveLength(1);

    act(() => result.current.reload());

    await waitFor(() => expect(result.current.days[TODAY]?.bookings).toHaveLength(3));
    await waitFor(() => expect(result.current.days[FREE_DAY]?.bookings).toEqual([]));
  });
});
