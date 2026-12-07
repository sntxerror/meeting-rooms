"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { getEarlyEnd } from "@/domain/booking/booking.rules";
import { getUntitled } from "@/lib/timeline/format";
import type { EndBookingDialogProps } from "./EndBookingDialog.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function EndBookingDialog({
  booking,
  now,
  isEnding = false,
  onCancel,
  onConfirm,
  isInline,
}: EndBookingDialogProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  return (
    <AlertDialog
      isOpen={booking !== null}
      onOpenChange={(isOpen) => !isOpen && !isEnding && onCancel()}
      title={t.title}
      description={
        booking
          ? format(t.description, {
              title: booking.title ?? getUntitled(locale),
              time: getEarlyEnd(booking, now),
            })
          : ""
      }
      actionLabel={t.confirm}
      cancelLabel={t.cancel}
      isActionLoading={isEnding}
      onAction={() => booking && onConfirm(booking)}
      isInline={isInline}
    />
  );
}
