import { useCallback, useEffect, useState } from "react";
import { bookingsApi } from "@/api/bookings.api";
import { ApiError } from "@/api/errors";
import type { Booking } from "@/domain/booking/booking.types";

type Result = {
  /** Identifies the request this result answers. */
  key: string;
  bookings: Booking[];
  error: string | null;
};

/** Read side only. Mutations arrive with the booking form. */
export function useBookings(date: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = `${date}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    bookingsApi.list(date, controller.signal).then(
      (bookings) => {
        if (!controller.signal.aborted) setResult({ key, bookings, error: null });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof ApiError ? error.message : "Не удалось загрузить брони";
        setResult({ key, bookings: [], error: message });
      },
    );

    return () => controller.abort();
  }, [date, key]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  // Derived, so a stale result is never shown for a newly selected date.
  const isLoading = result?.key !== key;

  return {
    bookings: isLoading ? [] : result.bookings,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  };
}
