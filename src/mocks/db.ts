import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { createSeedBookings } from "./seed";

/** In-memory store. State lives until the page reloads. */
let bookings: Booking[] = createSeedBookings();

export const db = {
  reset(next: Booking[] = createSeedBookings()) {
    bookings = [...next];
  },

  listByDate(date: string): Booking[] {
    return bookings
      .filter((booking) => booking.date === date)
      .sort((a, b) => a.start.localeCompare(b.start));
  },

  findById(id: string): Booking | undefined {
    return bookings.find((booking) => booking.id === id);
  },

  create(draft: BookingDraft): Booking {
    const booking = { ...draft, id: crypto.randomUUID() };
    bookings.push(booking);
    return booking;
  },

  update(id: string, draft: BookingDraft): Booking {
    const booking = { ...draft, id };
    bookings = bookings.map((item) => (item.id === id ? booking : item));
    return booking;
  },

  remove(id: string) {
    bookings = bookings.filter((booking) => booking.id !== id);
  },
};
