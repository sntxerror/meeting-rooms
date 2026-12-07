import type { Booking } from "@/domain/booking/booking.types";
import type { BookingListStatus } from "./BookingList.enums";

export type BookingListProps = {
  status: BookingListStatus;
  bookings: Booking[];
  errorMessage?: string;
  onRetry?: () => void;
  className?: string;
};
