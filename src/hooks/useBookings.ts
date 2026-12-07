import { useCallback, useEffect, useState } from "react";
import { bookingsApi } from "@/api/bookings.api";
import { ApiError } from "@/api/errors";
import { apiMessages } from "@/api/messages";
import type { Booking } from "@/domain/booking/booking.types";

type Result = {
  date: string;
  key: string;
  bookings: Booking[];
  error: ApiError | null;
};

export function useBookings(date: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = `${date}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    bookingsApi.list(date, controller.signal).then(
      (bookings) => {
        if (!controller.signal.aborted) setResult({ date, key, bookings, error: null });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const apiError =
          error instanceof ApiError ? error : new ApiError(apiMessages.en.loadFailed, 0);
        setResult({ date, key, bookings: [], error: apiError });
      },
    );

    return () => controller.abort();
  }, [date, key]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  // Another date's data is never shown. A refresh of the same date keeps the
  // list on screen, while a retry after an error shows the loading state.
  const isStale = result?.key !== key;
  const isLoading = result?.date !== date || (isStale && result.error !== null);

  return {
    bookings: isLoading ? [] : result.bookings,
    error: isLoading ? null : result.error,
    isLoading,
    isRefreshing: isStale && !isLoading,
    reload,
  };
}
