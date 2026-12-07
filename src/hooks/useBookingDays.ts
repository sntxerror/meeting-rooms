import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bookingsApi } from "@/api/bookings.api";
import { ApiError } from "@/api/errors";
import { apiMessages } from "@/api/messages";
import type { Booking } from "@/domain/booking/booking.types";
import type { BookingDay } from "./useBookingDays.types";

type Result = { attempt: number; bookings: Booking[]; error: ApiError | null };

/**
 * `useBookings` for a run of days, one request per date. Dates already shown stay
 * on screen while they refresh; only dates new to the list are requested.
 */
export function useBookingDays(dates: readonly string[]) {
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  /** Attempt at which each date in the current list was last answered. */
  const answered = useRef(new Map<string, number>());
  const key = dates.join(",");

  useEffect(() => {
    const controller = new AbortController();
    const wanted = key ? key.split(",") : [];

    // Dates that left the list are requested again when they come back.
    for (const date of answered.current.keys()) {
      if (!wanted.includes(date)) answered.current.delete(date);
    }

    for (const date of wanted) {
      if (answered.current.get(date) === attempt) continue;

      const settle = (bookings: Booking[], error: ApiError | null) => {
        if (controller.signal.aborted) return;
        answered.current.set(date, attempt);
        setResults((all) => ({ ...all, [date]: { attempt, bookings, error } }));
      };

      bookingsApi.list(date, controller.signal).then(
        (bookings) => settle(bookings, null),
        (error: unknown) =>
          settle(
            [],
            error instanceof ApiError
              ? error
              : new ApiError(apiMessages.en.loadFailed, 0),
          ),
      );
    }

    return () => controller.abort();
  }, [key, attempt]);

  const days = useMemo(() => {
    const entries = (key ? key.split(",") : []).map((date): [string, BookingDay] => {
      const result = results[date];
      const isLoading = !result || (result.error !== null && result.attempt !== attempt);
      return [
        date,
        isLoading
          ? { bookings: [], error: null, isLoading }
          : { bookings: result.bookings, error: result.error, isLoading },
      ];
    });
    return Object.fromEntries(entries);
  }, [key, results, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  /** Shows a change before the server confirms it. The next reload overrides it. */
  const preview = useCallback((booking: Booking) => {
    setResults((all) =>
      Object.fromEntries(
        Object.entries(all).map(([date, result]) => {
          const others = result.bookings.filter(({ id }) => id !== booking.id);
          const bookings =
            date === booking.date
              ? [...others, booking].sort((a, b) => a.start.localeCompare(b.start))
              : others;
          return [date, { ...result, bookings }];
        }),
      ),
    );
  }, []);

  return { days, reload, preview };
}
