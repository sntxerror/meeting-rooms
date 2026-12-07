import type { Booking } from "@/domain/booking/booking.types";

export type EndBookingDialogProps = {
  booking: Booking | null;
  now: Date;
  isEnding?: boolean;
  onCancel: () => void;
  onConfirm: (booking: Booking) => void;
  isInline?: boolean;
};
