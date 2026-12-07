"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { formatDay, UNTITLED } from "@/lib/timeline/format";
import type { DeleteBookingDialogProps } from "./DeleteBookingDialog.types";

export function DeleteBookingDialog({
  booking,
  isDeleting = false,
  onCancel,
  onConfirm,
  isInline,
}: DeleteBookingDialogProps) {
  return (
    <AlertDialog
      isOpen={booking !== null}
      onOpenChange={(isOpen) => !isOpen && !isDeleting && onCancel()}
      title="Удалить бронь?"
      description={
        booking
          ? `«${booking.title ?? UNTITLED}», ${formatDay(booking.date)}, ${booking.start}–${booking.end}. Это действие нельзя отменить.`
          : ""
      }
      actionLabel="Удалить"
      cancelLabel="Отмена"
      isActionLoading={isDeleting}
      onAction={() => booking && onConfirm(booking)}
      isInline={isInline}
    />
  );
}
