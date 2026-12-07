import type { BookingDraft } from "@/domain/booking/booking.types";

export type BookingFormDialogProps = {
  /** Initial field values. Mount the dialog anew (`key`) to reset them. */
  initial: BookingDraft;
  bookingId?: string;
  onClose: () => void;
  onDelete?: () => void;
  onSaved: (draft: BookingDraft) => void;
  onSettled: () => void;
  isInline?: boolean;
};
