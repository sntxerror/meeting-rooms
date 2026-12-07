import type { Booking, BookingDraft, TimeRange } from "@/domain/booking/booking.types";
import type { BookingDay } from "@/hooks/useBookingDays.types";
import type { DayRange } from "@/lib/timeline/range";

/** A new `key` scrolls to `date`, even if it is the same date as before. */
export type ScrollRequest = {
  date: string;
  key: number;
};

export type BookingTimelineProps = {
  roomName: string;
  range: DayRange;
  days: Record<string, BookingDay>;
  now: Date;
  scrollRequest: ScrollRequest;
  onVisibleDateChange: (date: string) => void;
  onShowDate: (date: string) => void;
  onRetry: () => void;
  onCreate: (date: string, slot: TimeRange) => void;
  onOpen?: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
  onEnd?: (booking: Booking) => void;
  onMove?: (booking: Booking, target: BookingDraft) => void;
  className?: string;
};
