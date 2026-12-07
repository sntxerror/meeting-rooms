import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockScenarios } from "@/mocks/scenarios";
import { FREE_DAY, freezeClock } from "@/test/clock";
import { useBookingMutations } from "./useBookingMutations";
import { useBookings } from "./useBookings";

freezeClock();

const draft = { date: FREE_DAY, start: "10:00", end: "11:00", title: "Sync" };

async function renderBooking() {
  const view = renderHook(() => {
    const list = useBookings(FREE_DAY);
    return { list, mutations: useBookingMutations(list.reload) };
  });
  await waitFor(() => expect(view.result.current.list.isLoading).toBe(false));
  return view.result;
}

describe("useBookingMutations", () => {
  it("resolves true and refreshes the list after a success", async () => {
    const result = await renderBooking();

    await act(async () => {
      expect(await result.current.mutations.create(draft)).toBe(true);
    });

    await waitFor(() => expect(result.current.list.bookings).toHaveLength(1));
    expect(result.current.mutations).toMatchObject({
      error: null,
      isSubmitting: false,
    });
  });

  it("on a surprise conflict: resolves false, explains it and refreshes", async () => {
    const result = await renderBooking();
    mockScenarios.conflictOnNextWrite();

    await act(async () => {
      expect(await result.current.mutations.create(draft)).toBe(false);
    });

    expect(result.current.mutations.error).toMatchObject({
      isConflict: true,
      message: "This time overlaps another booking",
    });
    await waitFor(() =>
      expect(result.current.list.bookings).toEqual([
        expect.objectContaining({ title: "Booked by another user" }),
      ]),
    );

    act(() => result.current.mutations.clearError());
    expect(result.current.mutations.error).toBeNull();
  });

  it("is submitting while the request is in flight", async () => {
    const result = await renderBooking();

    let pending!: Promise<boolean>;
    act(() => {
      pending = result.current.mutations.remove("missing");
    });
    expect(result.current.mutations.isSubmitting).toBe(true);

    await act(() => pending);
    expect(result.current.mutations).toMatchObject({
      isSubmitting: false,
      error: expect.objectContaining({ status: 404 }),
    });
  });
});
