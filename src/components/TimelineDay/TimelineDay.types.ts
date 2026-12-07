import type { BookingBlockProps } from "@/components/BookingBlock/BookingBlock.types";
import type { Booking, BookingDraft, TimeRange } from "@/domain/booking/booking.types";
import type { BookingDay } from "@/hooks/useBookingDays.types";

export type DragPreview = {
  target: BookingDraft;
  problem?: string;
};

export type TimelineDayProps = {
  date: string;
  day?: BookingDay;
  now: Date;
  draggedId?: string;
  dragPreview?: DragPreview;
  onRetry: () => void;
  onCreate: (date: string, slot: TimeRange) => void;
  onOpen?: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
  onEnd?: (booking: Booking) => void;
  onDragStart?: BookingBlockProps["onDragStart"];
  className?: string;
};
