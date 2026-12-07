import type { BookingRuleCode, RoomState } from "./booking.enums";

export type Booking = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  start: string;
  /** HH:mm */
  end: string;
  title?: string;
  description?: string;
};

export type BookingDraft = Omit<Booking, "id">;

export type BookingValidationContext = {
  now: Date;
  existing: readonly Booking[];
  editingId?: string;
};

export type BookingRule = {
  code: BookingRuleCode;
  field: keyof BookingDraft;
  message: string;
  isViolated: (draft: BookingDraft, context: BookingValidationContext) => boolean;
};

export type BookingViolation = Pick<BookingRule, "code" | "field" | "message">;

export type BookingFieldErrors = Partial<Record<keyof BookingDraft, string>>;

export type TimeRange = Pick<Booking, "start" | "end">;

export type TimeOption = {
  time: string;
  isAvailable: boolean;
};

export type RoomStatus =
  { state: RoomState.Closed } | { state: RoomState.Free | RoomState.Busy; until: string };
