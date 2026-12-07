import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { request } from "./http";

/** The only module that knows the endpoint layout. */
export const bookingsApi = {
  list: (date: string, signal?: AbortSignal) =>
    request<Booking[]>(`/bookings?date=${encodeURIComponent(date)}`, { signal }),

  create: (draft: BookingDraft) =>
    request<Booking>("/bookings", { method: "POST", body: JSON.stringify(draft) }),

  update: (id: string, patch: Partial<BookingDraft>) =>
    request<Booking>(`/bookings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  remove: (id: string) =>
    request<void>(`/bookings/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
