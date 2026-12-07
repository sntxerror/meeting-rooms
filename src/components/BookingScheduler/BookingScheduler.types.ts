import type { BookingDraft } from "@/domain/booking/booking.types";

export type BookingSchedulerProps = {
  initialDate?: string;
};

export type FormRequest = {
  /** Remounts the form, so each opening starts from `initial`. */
  key: number;
  bookingId?: string;
  initial: BookingDraft;
};
