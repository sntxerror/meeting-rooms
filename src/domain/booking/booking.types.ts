import type { BookingRuleCode } from "./booking.enums";

export type Booking = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  start: string;
  /** HH:mm */
  end: string;
  title?: string;
};

export type BookingDraft = Omit<Booking, "id">;

export type BookingValidationContext = {
  /** Injected so that rules stay pure and testable. */
  now: Date;
  /** Bookings the draft is checked against. */
  existing: readonly Booking[];
  /** Id of the booking being edited, so it does not conflict with itself. */
  editingId?: string;
};

export type BookingRule = {
  code: BookingRuleCode;
  field: keyof BookingDraft;
  message: string;
  isViolated: (draft: BookingDraft, context: BookingValidationContext) => boolean;
};

export type BookingViolation = Pick<BookingRule, "code" | "field" | "message">;

/** First message per form field. */
export type BookingFieldErrors = Partial<Record<keyof BookingDraft, string>>;
