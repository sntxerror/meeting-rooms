"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { useState } from "react";
import { BookingDetailsPanel } from "@/components/BookingDetailsPanel";
import { BookingFormDialog } from "@/components/BookingFormDialog";
import { BookingTimeline } from "@/components/BookingTimeline";
import type { ScrollRequest } from "@/components/BookingTimeline/BookingTimeline.types";
import { DeleteBookingDialog } from "@/components/DeleteBookingDialog";
import { EndBookingDialog } from "@/components/EndBookingDialog";
import { TimelineLegend } from "@/components/TimelineLegend";
import { TimelineToolbar } from "@/components/TimelineToolbar";
import {
  DEFAULT_DURATION_MINUTES,
  WORKDAY_START,
} from "@/domain/booking/booking.constants";
import {
  isBookingLocked,
  isBookingOngoing,
  suggestNewBooking,
  validateBooking,
} from "@/domain/booking/booking.rules";
import type {
  Booking,
  BookingDraft,
  BookingViolation,
  TimeRange,
} from "@/domain/booking/booking.types";
import { shiftDate, toISODate, toMinutes, toTime } from "@/domain/booking/time";
import { useBookingDays } from "@/hooks/useBookingDays";
import { useBookingMutations } from "@/hooks/useBookingMutations";
import { useClock } from "@/hooks/useNow";
import { getErrorMessage, localizeViolations } from "@/i18n/errorMessages";
import { COMPACT_QUERY } from "@/lib/media";
import { getNeighbours } from "@/lib/timeline/neighbours";
import { includeDate, rangeAround } from "@/lib/timeline/range";
import { windowAround } from "@/lib/timeline/scale";
import styles from "./BookingScheduler.module.css";
import type { BookingSchedulerProps, FormRequest } from "./BookingScheduler.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const FALLBACK_SLOT: TimeRange = {
  start: WORKDAY_START,
  end: toTime(toMinutes(WORKDAY_START) + DEFAULT_DURATION_MINUTES),
};

const messages = defineMessages({ en, ru });

export function BookingScheduler({ initialDate }: BookingSchedulerProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const { now, refresh: refreshClock } = useClock();
  const today = toISODate(now);
  const [date, setDate] = useState(initialDate ?? today);
  const [range, setRange] = useState(() => includeDate(rangeAround(today), date));
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest>({ date, key: 0 });
  const [form, setForm] = useState<FormRequest | null>(null);
  const [viewing, setViewing] = useState<Booking | null>(null);
  const [deleting, setDeleting] = useState<Booking | null>(null);
  const [ending, setEnding] = useState<Booking | null>(null);
  const [refusal, setRefusal] = useState<BookingViolation | null>(null);

  const isTouch = useMediaQuery("(pointer: coarse)");
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const dates = windowAround(date);
  // Today and tomorrow are loaded at any scroll position: the room's live status
  // and the "new booking" button depend on them.
  const { days, reload, preview } = useBookingDays([
    ...new Set([...dates, today, shiftDate(today, 1)]),
  ]);
  // Drag and delete; the form has its own, to keep its errors inside it.
  const actions = useBookingMutations(reload);
  const failure = actions.error
    ? getErrorMessage(actions.error, locale)
    : refusal && localizeViolations([refusal], locale)[0]?.message;

  function clearFailure() {
    setRefusal(null);
    actions.clearError();
  }

  function showDay(next: string) {
    setDate(next);
    // Going back to today also drops the days added with "show more".
    setRange((current) =>
      next === today ? rangeAround(today) : includeDate(current, next),
    );
    setScrollRequest(({ key }) => ({ date: next, key: key + 1 }));
  }

  function jumpTo(next: string) {
    setViewing(null);
    showDay(next);
  }

  function view(booking: Booking) {
    setViewing(booking);
    if (booking.date !== date) showDay(booking.date);
  }

  function openForm(initial: BookingDraft, bookingId?: string) {
    clearFailure();
    setForm((current) => ({ key: (current?.key ?? 0) + 1, initial, bookingId }));
  }

  function handleNew() {
    const suggestion = suggestNewBooking(
      date,
      new Date(),
      (day) => days[day]?.bookings ?? [],
    );
    openForm({ date: suggestion.date, ...(suggestion.slot ?? FALLBACK_SLOT) });
  }

  function handleEdit({ id, ...draft }: Booking) {
    setViewing(null);
    openForm(draft, id);
  }

  function closeViewOf({ id }: Booking) {
    setViewing((current) => (current?.id === id ? null : current));
  }

  function handleDeleteRequest(booking: Booking) {
    clearFailure();
    setDeleting(booking);
  }

  async function handleDelete(booking: Booking) {
    await actions.remove(booking.id);
    setDeleting(null);
    closeViewOf(booking);
    // Deleting from the edit form closes it too, so a refusal is not hidden.
    setForm((current) => (current?.bookingId === booking.id ? null : current));
  }

  function handleEndRequest(booking: Booking) {
    clearFailure();
    refreshClock();
    setEnding(booking);
  }

  async function handleEnd(booking: Booking) {
    await actions.end(booking.id);
    refreshClock();
    setEnding(null);
    closeViewOf(booking);
  }

  async function handleMove(booking: Booking, target: BookingDraft) {
    if (actions.isSubmitting) return;
    clearFailure();

    const [violation] = validateBooking(target, {
      now: new Date(),
      existing: days[target.date]?.bookings ?? [],
      editingId: booking.id,
    });
    if (violation) {
      setRefusal(violation);
      return;
    }

    const { date: day, start, end } = target;
    preview({ ...booking, date: day, start, end });
    await actions.update(booking.id, { date: day, start, end });
  }

  // Only the days around the meeting: others loaded would leave gaps to jump over.
  const { previous, next } = viewing
    ? getNeighbours(
        windowAround(viewing.date).flatMap((day) => days[day]?.bookings ?? []),
        viewing,
      )
    : {};

  return (
    <section className={styles.root} aria-label={t.label}>
      <TimelineToolbar
        date={date}
        today={today}
        onDateChange={jumpTo}
        onCreate={handleNew}
      />

      {failure && (
        <Banner
          status="error"
          title={t.failureTitle}
          description={failure}
          isDismissable
          onDismiss={clearFailure}
        />
      )}

      <div className={styles.stage}>
        <div inert={viewing !== null}>
          <BookingTimeline
            roomName={t.roomName}
            range={range}
            days={days}
            now={now}
            scrollRequest={scrollRequest}
            onVisibleDateChange={setDate}
            onShowDate={jumpTo}
            onRetry={reload}
            onCreate={(day, slot) => openForm({ date: day, ...slot })}
            onOpen={isCompact ? setViewing : undefined}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
            onEnd={handleEndRequest}
            onMove={isTouch ? undefined : handleMove}
          />
        </div>
        {viewing && (
          <BookingDetailsPanel
            className={styles.panel}
            booking={viewing}
            isLocked={isBookingLocked(viewing, now)}
            onClose={() => setViewing(null)}
            onPrevious={previous && (() => view(previous))}
            onNext={next && (() => view(next))}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
            onEnd={isBookingOngoing(viewing, now) ? handleEndRequest : undefined}
          />
        )}
      </div>

      <TimelineLegend />

      {form && (
        <BookingFormDialog
          key={form.key}
          initial={form.initial}
          bookingId={form.bookingId}
          onClose={() => setForm(null)}
          onDelete={
            form.bookingId
              ? () => handleDeleteRequest({ ...form.initial, id: form.bookingId! })
              : undefined
          }
          onSettled={reload}
          onSaved={(saved) => {
            setForm(null);
            if (saved.date !== date) jumpTo(saved.date);
          }}
        />
      )}
      <DeleteBookingDialog
        booking={deleting}
        isDeleting={actions.isSubmitting}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
      <EndBookingDialog
        booking={ending}
        now={now}
        isEnding={actions.isSubmitting}
        onCancel={() => setEnding(null)}
        onConfirm={handleEnd}
      />
    </section>
  );
}
