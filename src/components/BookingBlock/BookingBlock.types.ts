import type { PointerEvent } from "react";
import type { BookingEdge } from "@/domain/booking/booking.enums";
import type { Booking } from "@/domain/booking/booking.types";
import type { BookingBlockStatus } from "./BookingBlock.enums";

export type BookingBlockProps = {
  booking: Booking;
  status: BookingBlockStatus;
  left: number;
  width: number;
  isDragging?: boolean;
  isHoverDisabled?: boolean;
  onOpen?: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
  onEnd?: (booking: Booking) => void;
  onDragStart?: (
    booking: Booking,
    event: PointerEvent<HTMLElement>,
    edge?: BookingEdge,
  ) => void;
  className?: string;
};
