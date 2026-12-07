import type { Booking } from "@/domain/booking/booking.types";

export type DeleteBookingDialogProps = {
  booking: Booking | null;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: (booking: Booking) => void;
  isInline?: boolean;
};
