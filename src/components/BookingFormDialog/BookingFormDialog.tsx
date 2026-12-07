"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Trash2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  getEndOptions,
  getStartOptions,
  moveStart,
  toFieldErrors,
  validateBooking,
} from "@/domain/booking/booking.rules";
import type { BookingDraft } from "@/domain/booking/booking.types";
import { toISODate } from "@/domain/booking/time";
import { useBookingMutations } from "@/hooks/useBookingMutations";
import { useBookings } from "@/hooks/useBookings";
import { useNow } from "@/hooks/useNow";
import { getErrorMessage, localizeViolations } from "@/i18n/errorMessages";
import styles from "./BookingFormDialog.module.css";
import { toSelectorOptions } from "./BookingFormDialog.options";
import type { BookingFormDialogProps } from "./BookingFormDialog.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function BookingFormDialog({
  initial,
  bookingId,
  onClose,
  onDelete,
  onSaved,
  onSettled,
  isInline,
}: BookingFormDialogProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const [draft, setDraft] = useState(initial);
  const [isChecked, setChecked] = useState(false);
  const formId = useId();
  const now = useNow();
  // The chosen date may be outside the timeline's window, so it is fetched here.
  const { bookings, reload } = useBookings(draft.date);
  const { create, update, error, clearError, isSubmitting } = useBookingMutations(() => {
    reload();
    onSettled();
  });

  const validate = (at: Date) =>
    validateBooking(draft, { now: at, existing: bookings, editingId: bookingId });
  const violations = isChecked ? validate(now) : [];
  // Client checks reflect the current input; the server's answer fills the gaps.
  const errors = toFieldErrors(
    localizeViolations(
      violations.length > 0 ? violations : (error?.violations ?? []),
      locale,
    ),
  );
  const status = (field: keyof BookingDraft) =>
    errors[field] ? { type: "error" as const, message: errors[field] } : undefined;

  const context = { now, existing: bookings, editingId: bookingId };

  function change(patch: Partial<BookingDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    clearError();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSubmitting) return;
    setChecked(true);
    if (validate(new Date()).length > 0) return;

    const clean: BookingDraft = {
      ...draft,
      title: draft.title?.trim() || undefined,
      description: draft.description?.trim() || undefined,
    };
    const isSaved = bookingId ? await update(bookingId, clean) : await create(clean);
    if (isSaved) onSaved(clean);
  }

  const heading = bookingId ? t.editHeading : t.newHeading;

  return (
    <Dialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && !isSubmitting && onClose()}
      // Closes on Escape and on a click outside; "form" would ignore the latter.
      purpose="info"
      width={480}
      maxHeight="90dvh"
      isInline={isInline}
    >
      <Layout
        height="auto"
        padding={6}
        header={
          <DialogHeader title={heading} onOpenChange={() => !isSubmitting && onClose()} />
        }
        content={
          <LayoutContent>
            <form id={formId} className={styles.form} onSubmit={handleSubmit} noValidate>
              {error && (
                <Banner
                  status="error"
                  title={error.isConflict ? t.conflictTitle : t.failureTitle}
                  description={
                    error.isConflict
                      ? t.conflictDescription
                      : getErrorMessage(error, locale)
                  }
                />
              )}
              <FormLayout>
                <DateInput
                  label={t.date}
                  value={(draft.date || undefined) as ISODateString | undefined}
                  min={toISODate(now) as ISODateString}
                  onChange={(value) => change({ date: value ?? "" })}
                  weekStartsOn="mon"
                  status={status("date")}
                  width="100%"
                />
                <div className={styles.times}>
                  <Selector
                    label={t.start}
                    options={toSelectorOptions(
                      getStartOptions(draft.date, context),
                      draft.start,
                    )}
                    value={draft.start || undefined}
                    onChange={(start) =>
                      start && change(moveStart(draft.date, draft, start, context))
                    }
                    status={status("start")}
                    statusVariant="detached"
                    presentation="adaptive"
                    width="100%"
                  />
                  <Selector
                    label={t.end}
                    options={toSelectorOptions(
                      getEndOptions(draft.date, draft.start, context),
                      draft.end,
                    )}
                    value={draft.end || undefined}
                    onChange={(end) => end && change({ end })}
                    status={status("end")}
                    statusVariant="detached"
                    presentation="adaptive"
                    width="100%"
                  />
                </div>
                <TextInput
                  label={t.title}
                  isOptional
                  value={draft.title ?? ""}
                  onChange={(title) => change({ title })}
                  width="100%"
                />
                <TextArea
                  label={t.description}
                  isOptional
                  rows={4}
                  value={draft.description ?? ""}
                  onChange={(description) => change({ description })}
                  width="100%"
                />
              </FormLayout>
            </form>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <div className={styles.actions}>
              {bookingId && onDelete && (
                <Button
                  label={t.delete}
                  variant="destructive"
                  icon={<Trash2 aria-hidden size={16} />}
                  isDisabled={isSubmitting}
                  onClick={onDelete}
                  className={styles.delete}
                />
              )}
              <Button label={t.cancel} isDisabled={isSubmitting} onClick={onClose} />
              <Button
                label={bookingId ? t.save : t.create}
                type="submit"
                form={formId}
                variant="primary"
                isLoading={isSubmitting}
              />
            </div>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}
