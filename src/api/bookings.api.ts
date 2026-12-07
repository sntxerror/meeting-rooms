import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { request } from "./http";

const CLEARABLE = ["title", "description"] as const;

/** JSON drops `undefined`, so a cleared text field is sent as an empty string. */
function keepCleared(patch: Partial<BookingDraft>): Partial<BookingDraft> {
  const result = { ...patch };
  for (const field of CLEARABLE) {
    if (field in result) result[field] ??= "";
  }
  return result;
}

export const bookingsApi = {
  list: (date: string, signal?: AbortSignal) =>
    request<Booking[]>(`/bookings?date=${encodeURIComponent(date)}`, { signal }),

  create: (draft: BookingDraft) =>
    request<Booking>("/bookings", { method: "POST", body: JSON.stringify(draft) }),

  update: (id: string, patch: Partial<BookingDraft>) =>
    request<Booking>(`/bookings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(keepCleared(patch)),
    }),

  end: (id: string) =>
    request<Booking>(`/bookings/${encodeURIComponent(id)}/end`, { method: "POST" }),

  remove: (id: string) =>
    request<void>(`/bookings/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
