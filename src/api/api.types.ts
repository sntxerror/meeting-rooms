import type { BookingViolation } from "@/domain/booking/booking.types";

export type ApiErrorBody = {
  message: string;
  violations?: BookingViolation[];
};
