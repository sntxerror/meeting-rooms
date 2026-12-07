"use client";

import { clsx } from "clsx";
import { useEffect, useLayoutEffect, useRef } from "react";
import { RoomTrackHeader } from "@/components/RoomTrackHeader";
import { TimelineDay } from "@/components/TimelineDay";
import { TimelineEdge } from "@/components/TimelineEdge";
import { TimelineEdgeSide } from "@/components/TimelineEdge/TimelineEdge.enums";
import { getRoomStatus, validateBooking } from "@/domain/booking/booking.rules";
import type { BookingDraft } from "@/domain/booking/booking.types";
import { diffDays, minutesOfDay, shiftDate, toISODate } from "@/domain/booking/time";
import { isChanged, useBookingDrag, type Drag } from "@/hooks/useBookingDrag";
import { localizeViolations } from "@/i18n/errorMessages";
import { datesIn } from "@/lib/timeline/range";
import {
  DAY_WIDTH,
  EDGE_WIDTH,
  FOCUS_RATIO,
  getJumpPosition,
} from "@/lib/timeline/scale";
import styles from "./BookingTimeline.module.css";
import type { BookingTimelineProps } from "./BookingTimeline.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function BookingTimeline({
  roomName,
  range,
  days,
  now,
  scrollRequest,
  onVisibleDateChange,
  onShowDate,
  onRetry,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
  onEnd,
  onMove,
  className,
}: BookingTimelineProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const handledRequest = useRef<number | null>(null);
  const visible = useRef(scrollRequest.date);

  const dates = datesIn(range);
  const today = toISODate(now);
  const { drag, startDrag } = useBookingDrag({
    viewportRef,
    canvasRef,
    dates,
    onDrop: (booking, target) => onMove?.(booking, target),
  });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || handledRequest.current === scrollRequest.key) return;
    handledRequest.current = scrollRequest.key;

    const { date } = scrollRequest;
    const current = new Date();
    viewport.scrollLeft = getJumpPosition(
      EDGE_WIDTH + diffDays(range.from, date) * DAY_WIDTH,
      viewport.clientWidth,
      date === toISODate(current) ? minutesOfDay(current) : undefined,
    );
    visible.current = date;
  }, [range.from, scrollRequest]);

  function handleScroll() {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const focus = viewport.scrollLeft + viewport.clientWidth * FOCUS_RATIO - EDGE_WIDTH;
    const index = Math.floor(focus / DAY_WIDTH);
    const date = dates[Math.max(0, Math.min(index, dates.length - 1))];
    if (date && date !== visible.current) {
      visible.current = date;
      onVisibleDateChange(date);
    }
  }

  // A mouse wheel scrolls through time, unless the page itself needs it.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    function handleWheel(event: WheelEvent) {
      const { scrollHeight, clientHeight } = document.documentElement;
      const isVertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      if (event.ctrlKey || !isVertical || scrollHeight > clientHeight) return;
      // A hover card scrolls its own text.
      if ((event.target as Element).closest("[popover]")) return;
      event.preventDefault();
      // `deltaMode` 1 counts lines rather than pixels.
      viewport!.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 32 : 1);
    }
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, []);

  function describeDrop({ booking, target }: Drag) {
    const violations = validateBooking(target, {
      now,
      existing: days[target.date]?.bookings ?? [],
      editingId: booking.id,
    });
    return {
      target: target as BookingDraft,
      problem: isChanged(booking, target)
        ? localizeViolations(violations, locale)[0]?.message
        : undefined,
    };
  }

  const todayData = days[today];

  return (
    <div
      className={clsx(
        styles.root,
        drag && (drag.edge ? styles.isResizing : styles.isDragging),
        className,
      )}
    >
      <RoomTrackHeader
        className={styles.track}
        name={roomName}
        status={
          todayData && !todayData.isLoading && !todayData.error
            ? getRoomStatus(now, todayData.bookings)
            : undefined
        }
      />
      {/* Focusable so that arrow keys scroll it. */}
      <div
        ref={viewportRef}
        className={styles.viewport}
        onScroll={handleScroll}
        role="region"
        aria-label={t.label}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <div className={styles.strip}>
          <TimelineEdge
            side={TimelineEdgeSide.Past}
            onClick={() => onShowDate(shiftDate(range.from, -1))}
          />
          <div ref={canvasRef} className={styles.canvas}>
            {dates.map((date) => (
              <TimelineDay
                key={date}
                date={date}
                day={days[date]}
                now={now}
                draggedId={drag?.booking.id}
                dragPreview={drag?.target.date === date ? describeDrop(drag) : undefined}
                onRetry={onRetry}
                onCreate={onCreate}
                onOpen={onOpen}
                onEdit={onEdit}
                onDelete={onDelete}
                onEnd={onEnd}
                onDragStart={onMove ? startDrag : undefined}
              />
            ))}
          </div>
          <TimelineEdge
            side={TimelineEdgeSide.Future}
            onClick={() => onShowDate(shiftDate(range.to, 1))}
          />
        </div>
      </div>
    </div>
  );
}
