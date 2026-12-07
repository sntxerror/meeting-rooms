import type { Booking } from "@/domain/booking/booking.types";

export type BookingQuickActionsProps = {
  booking: Booking;
  isLocked: boolean;
  onEdit: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
  onEnd?: (booking: Booking) => void;
  className?: string;
};
