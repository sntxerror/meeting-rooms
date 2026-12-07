"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { getEarlyEnd } from "@/domain/booking/booking.rules";
import { UNTITLED } from "@/lib/timeline/format";
import type { EndBookingDialogProps } from "./EndBookingDialog.types";

export function EndBookingDialog({
  booking,
  now,
  isEnding = false,
  onCancel,
  onConfirm,
  isInline,
}: EndBookingDialogProps) {
  return (
    <AlertDialog
      isOpen={booking !== null}
      onOpenChange={(isOpen) => !isOpen && !isEnding && onCancel()}
      title="Отменить встречу?"
      description={
        booking
          ? `«${booking.title ?? UNTITLED}» останется на таймлайне, но закончится в ${getEarlyEnd(booking, now)}. Переговорная освободится.`
          : ""
      }
      actionLabel="Отменить встречу"
      cancelLabel="Не отменять"
      isActionLoading={isEnding}
      onAction={() => booking && onConfirm(booking)}
      isInline={isInline}
    />
  );
}
