"use client";

import { Button } from "@astryxdesign/core/Button";
import { Spinner } from "@astryxdesign/core/Spinner";
import { clsx } from "clsx";
import { Plus, RotateCw } from "lucide-react";
import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { BookingBlock } from "@/components/BookingBlock";
import { BookingBlockStatus } from "@/components/BookingBlock/BookingBlock.enums";
import { NowIndicator } from "@/components/NowIndicator";
import {
  SNAP_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
} from "@/domain/booking/booking.constants";
import {
  isBookingLocked,
  isBookingOngoing,
  suggestSlot,
} from "@/domain/booking/booking.rules";
import type { Booking, TimeRange } from "@/domain/booking/booking.types";
import { minutesOfDay, toISODate, toMinutes, toTime } from "@/domain/booking/time";
import { getErrorMessage } from "@/i18n/errorMessages";
import { formatDay, formatDuration } from "@/lib/timeline/format";
import {
  AFTER_WORK_WIDTH,
  BEFORE_WORK_WIDTH,
  DAY_WIDTH,
  HOUR_WIDTH,
  minutesToX,
  widthBetween,
  xToWorkMinutes,
} from "@/lib/timeline/scale";
import styles from "./TimelineDay.module.css";
import type { TimelineDayProps } from "./TimelineDay.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const OPENING = toMinutes(WORKDAY_START);
const CLOSING = toMinutes(WORKDAY_END);
const HOURS = Array.from(
  { length: (CLOSING - OPENING) / 60 + 1 },
  (_, index) => OPENING + index * 60,
);

const UNLOADED = { bookings: [], error: null, isLoading: false };

const geometry = {
  "--day-width": `${DAY_WIDTH}px`,
  "--hour-width": `${HOUR_WIDTH}px`,
  "--before-work": `${BEFORE_WORK_WIDTH}px`,
  "--after-work": `${AFTER_WORK_WIDTH}px`,
} as CSSProperties;

function getStatus(booking: Booking, now: Date): BookingBlockStatus {
  if (!isBookingLocked(booking, now)) return BookingBlockStatus.Upcoming;
  return isBookingOngoing(booking, now)
    ? BookingBlockStatus.Ongoing
    : BookingBlockStatus.Past;
}

const messages = defineMessages({ en, ru });

export function TimelineDay({
  date,
  day,
  now,
  draggedId,
  dragPreview,
  onRetry,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
  onEnd,
  onDragStart,
  className,
}: TimelineDayProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const [hover, setHover] = useState<TimeRange | null>(null);
  /**
   * Releasing a drag over free space also "clicks" the lane, so a click counts
   * only if the press started there too.
   */
  const isPressedOnLane = useRef(false);
  const { bookings, error, isLoading } = day ?? UNLOADED;
  const today = toISODate(now);
  const isToday = date === today;
  const nowX = minutesToX(minutesOfDay(now));
  const pastWidth = date < today ? DAY_WIDTH : isToday ? nowX : 0;
  const isReady = day !== undefined && !isLoading && !error;

  function slotAt(event: MouseEvent<HTMLElement>): TimeRange | null {
    if (!isReady || draggedId || event.target !== event.currentTarget) return null;
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    if (x < BEFORE_WORK_WIDTH || x > DAY_WIDTH - AFTER_WORK_WIDTH) return null;
    const start = Math.floor(xToWorkMinutes(x) / SNAP_MINUTES) * SNAP_MINUTES;
    return suggestSlot(date, start, { now, existing: bookings });
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    // With a button held this is a drag, which draws its own preview.
    if (event.pointerType === "mouse") {
      setHover(event.buttons === 0 ? slotAt(event) : null);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    isPressedOnLane.current = event.target === event.currentTarget;
    setHover(null);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (!isPressedOnLane.current) return;
    const slot = slotAt(event);
    if (slot) onCreate(date, slot);
  }

  const position = ({ start, end }: TimeRange) => ({
    left: minutesToX(toMinutes(start)),
    width: widthBetween(start, end),
  });

  return (
    <section
      className={clsx(styles.day, isToday && styles.today, className)}
      style={geometry}
      aria-label={formatDay(date, locale)}
      aria-busy={isLoading}
      data-date={date}
    >
      <h2 className={styles.heading}>
        <span className={styles.date}>
          {formatDay(date, locale)}{" "}
          {isToday && <span className={styles.badge}>{t.today}</span>}
        </span>
      </h2>

      <div className={styles.ruler} aria-hidden>
        {HOURS.map((minutes) => (
          <span
            key={minutes}
            className={styles.hour}
            style={{ left: minutesToX(minutes) }}
          >
            {toTime(minutes)}
          </span>
        ))}
      </div>

      {/* A pointer shortcut only: the toolbar button creates bookings by keyboard. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={clsx(styles.lane, hover && styles.bookable)}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={() => setHover(null)}
        onClick={handleClick}
        data-lane
      >
        <div className={clsx(styles.offHours, styles.before)} aria-hidden />
        <div className={clsx(styles.offHours, styles.after)} aria-hidden />
        <div className={styles.past} style={{ width: pastWidth }} aria-hidden />

        {bookings.map((booking) => (
          <BookingBlock
            key={booking.id}
            booking={booking}
            status={getStatus(booking, now)}
            {...position(booking)}
            isDragging={booking.id === draggedId}
            isHoverDisabled={draggedId !== undefined}
            onOpen={onOpen}
            onEdit={onEdit}
            onDelete={onDelete}
            onEnd={onEnd}
            onDragStart={onDragStart}
          />
        ))}

        {hover && !draggedId && (
          <div className={styles.suggestion} style={position(hover)} aria-hidden>
            <Plus size={16} />
            {hover.start}–{hover.end}
          </div>
        )}

        {dragPreview && (
          <div
            className={clsx(styles.drop, dragPreview.problem && styles.invalid)}
            style={position(dragPreview.target)}
            role="status"
          >
            <span className={styles.dropTime}>
              {dragPreview.target.start}–{dragPreview.target.end}
            </span>
            <span>
              {formatDuration(
                toMinutes(dragPreview.target.end) - toMinutes(dragPreview.target.start),
                locale,
              )}
            </span>
            {dragPreview.problem && <span>{dragPreview.problem}</span>}
          </div>
        )}

        {isLoading && (
          <div className={styles.state}>
            <Spinner
              size="md"
              aria-label={format(t.loading, { day: formatDay(date, locale) })}
            />
          </div>
        )}
        {error && (
          <div className={styles.state} role="alert">
            <span>
              {format(t.loadFailed, { reason: getErrorMessage(error, locale) })}
            </span>
            <Button
              label={t.retry}
              size="sm"
              icon={<RotateCw aria-hidden size={16} />}
              onClick={onRetry}
            />
          </div>
        )}
        {isReady && bookings.length === 0 && !dragPreview && (
          <p className={styles.empty}>{t.empty}</p>
        )}
      </div>

      {isToday && <NowIndicator x={nowX} time={toTime(minutesOfDay(now))} />}
    </section>
  );
}
