import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { request } from "./http";

export const bookingsApi = {
  list: (date: string, signal?: AbortSignal) =>
    request<Booking[]>(`/bookings?date=${encodeURIComponent(date)}`, { signal }),

  create: (draft: BookingDraft) =>
    request<Booking>("/bookings", { method: "POST", body: JSON.stringify(draft) }),

  update: (id: string, patch: Partial<BookingDraft>) =>
    request<Booking>(`/bookings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      // JSON drops `undefined`, so a cleared title is sent as an empty string.
      body: JSON.stringify(
        "title" in patch ? { ...patch, title: patch.title ?? "" } : patch,
      ),
    }),

  remove: (id: string) =>
    request<void>(`/bookings/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
