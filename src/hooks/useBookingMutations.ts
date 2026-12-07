import { useState } from "react";
import { bookingsApi } from "@/api/bookings.api";
import { ApiError } from "@/api/errors";
import { apiMessages } from "@/api/messages";
import type { BookingDraft } from "@/domain/booking/booking.types";

/**
 * Every action resolves to `true` on success. On `false` the form
 * keeps its input and shows `error` (see `isConflict` and `violations`).
 *
 * @param onSettled refetches the list: after a success, a conflict or a lost
 * response the server may differ from what is on screen.
 */
export function useBookingMutations(onSettled: () => void) {
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setSubmitting(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause : new ApiError(apiMessages.en.unexpected, 0),
      );
      return false;
    } finally {
      setSubmitting(false);
      onSettled();
    }
  }

  return {
    isSubmitting,
    error,
    clearError: () => setError(null),
    create: (draft: BookingDraft) => run(() => bookingsApi.create(draft)),
    update: (id: string, patch: Partial<BookingDraft>) =>
      run(() => bookingsApi.update(id, patch)),
    remove: (id: string) => run(() => bookingsApi.remove(id)),
    end: (id: string) => run(() => bookingsApi.end(id)),
  };
}
