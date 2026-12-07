"use client";

import { HoverCard } from "@astryxdesign/core/HoverCard";
import { clsx } from "clsx";
import { Lock } from "lucide-react";
import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { BookingQuickActions } from "@/components/BookingQuickActions";
import { BookingEdge } from "@/domain/booking/booking.enums";
import { toMinutes } from "@/domain/booking/time";
import { formatDuration, getUntitled, toExcerpt } from "@/lib/timeline/format";
import { BookingBlockStatus } from "./BookingBlock.enums";
import styles from "./BookingBlock.module.css";
import type { BookingBlockProps } from "./BookingBlock.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function BookingBlock({
  booking,
  status,
  left,
  width,
  isDragging = false,
  isHoverDisabled = false,
  onOpen,
  onEdit,
  onDelete,
  onEnd,
  onDragStart,
  className,
}: BookingBlockProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const { start, end, title = getUntitled(locale), description } = booking;
  const isLocked = status !== BookingBlockStatus.Upcoming;
  const isDraggable = !isLocked && onDragStart !== undefined;
  const excerpt = toExcerpt(description);
  const duration = formatDuration(toMinutes(end) - toMinutes(start), locale);
  const isOngoing = status === BookingBlockStatus.Ongoing;

  const pressedAt = useRef(0);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    pressedAt.current = event.clientX;
    // A finger scrolls the timeline, also on a laptop with a touch screen.
    if (!isDraggable || event.button !== 0 || event.pointerType === "touch") return;
    const { edge } = (event.target as HTMLElement).dataset;
    onDragStart(booking, event, edge as BookingEdge | undefined);
  }

  function handleClick(event: MouseEvent) {
    // `detail` is 0 for Enter and Space.
    const isKeyboard = event.detail === 0;
    if (onOpen) {
      // The release that ends a drag is not a request to open.
      if (isKeyboard || Math.abs(event.clientX - pressedAt.current) < 4) onOpen(booking);
    } else if (isKeyboard && !isLocked) {
      onEdit(booking);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    const remove = isOngoing ? onEnd : isLocked ? undefined : onDelete;
    if (!remove) return;
    event.preventDefault();
    remove(booking);
  }

  const block = (
    <button
      type="button"
      aria-haspopup={onOpen && "dialog"}
      className={clsx(
        styles.block,
        styles[status],
        isDraggable && styles.draggable,
        isDragging && styles.dragging,
        className,
      )}
      style={{ left, width }}
      data-booking={booking.id}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onDoubleClick={() => !onOpen && !isLocked && onEdit(booking)}
      onKeyDown={handleKeyDown}
    >
      <span className={styles.content}>
        <span className={styles.title}>
          {isLocked && <Lock size={14} aria-label={t.locked} />}
          {title}
        </span>
        <span className={styles.time}>
          {start}–{end}
        </span>
        {excerpt && <span className={styles.description}>{excerpt}</span>}
        <span className={styles.duration}>{duration}</span>
      </span>
      {isDraggable &&
        Object.values(BookingEdge).map((edge) => (
          <span
            key={edge}
            className={clsx(styles.handle, styles[`${edge}Edge`])}
            data-edge={edge}
            aria-hidden
          />
        ))}
    </button>
  );

  if (onOpen) return block;

  return (
    <HoverCard
      label={format(t.actions, { title })}
      // `false` also closes a card that is already open; `isEnabled` would not.
      isOpen={isHoverDisabled ? false : undefined}
      focusTrigger="always"
      touchTrigger="tap"
      delay={200}
      content={
        <BookingQuickActions
          booking={booking}
          isLocked={isLocked}
          onEdit={onEdit}
          onDelete={onDelete}
          onEnd={isOngoing ? onEnd : undefined}
        />
      }
    >
      {block}
    </HoverCard>
  );
}
