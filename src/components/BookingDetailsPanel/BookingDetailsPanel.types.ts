import type { Booking } from "@/domain/booking/booking.types";

export type BookingDetailsPanelProps = {
  booking: Booking;
  /** The booking has started, so it can no longer be changed. */
  isLocked: boolean;
  onClose: () => void;
  /** Show the meeting before or after this one; omit when there is none. */
  onPrevious?: () => void;
  onNext?: () => void;
  onEdit: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
  /** Set only while the meeting is in progress. */
  onEnd?: (booking: Booking) => void;
  className?: string;
};
