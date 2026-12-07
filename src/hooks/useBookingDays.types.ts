import type { ApiError } from "@/api/errors";
import type { Booking } from "@/domain/booking/booking.types";

export type BookingDay = {
  bookings: Booking[];
  error: ApiError | null;
  isLoading: boolean;
};
