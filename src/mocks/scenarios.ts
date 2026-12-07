import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { isOverlapping } from "@/domain/booking/time";
import { db } from "./db";

let isConflictPending = false;

/** Server behaviour the UI cannot predict, switched on for demos and tests. */
export const mockScenarios = {
  /** The next valid create or move loses its slot to another user (409). */
  conflictOnNextWrite() {
    isConflictPending = true;
  },

  reset() {
    isConflictPending = false;
  },

  /** Called by write handlers: stores the competing booking, once. */
  runConcurrentBooking({ date, start, end }: BookingDraft, current?: Booking) {
    // The other user cannot take time that the edited booking still occupies.
    const isOwnTime = current?.date === date && isOverlapping(current, { start, end });
    if (!isConflictPending || isOwnTime) return;

    isConflictPending = false;
    db.create({ date, start, end, title: "Booked by another user" });
  },
};
