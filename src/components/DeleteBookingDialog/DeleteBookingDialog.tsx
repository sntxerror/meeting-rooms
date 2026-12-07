"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { formatDay, getUntitled } from "@/lib/timeline/format";
import type { DeleteBookingDialogProps } from "./DeleteBookingDialog.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function DeleteBookingDialog({
  booking,
  isDeleting = false,
  onCancel,
  onConfirm,
  isInline,
}: DeleteBookingDialogProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  return (
    <AlertDialog
      isOpen={booking !== null}
      onOpenChange={(isOpen) => !isOpen && !isDeleting && onCancel()}
      title={t.title}
      description={
        booking
          ? format(t.description, {
              title: booking.title ?? getUntitled(locale),
              day: formatDay(booking.date, locale),
              start: booking.start,
              end: booking.end,
            })
          : ""
      }
      actionLabel={t.confirm}
      cancelLabel={t.cancel}
      isActionLoading={isDeleting}
      onAction={() => booking && onConfirm(booking)}
      isInline={isInline}
    />
  );
}
