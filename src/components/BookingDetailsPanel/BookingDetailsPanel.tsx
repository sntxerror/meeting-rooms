"use client";

import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { ChevronLeft, ChevronRight, CircleStop, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { toMinutes } from "@/domain/booking/time";
import { formatDay, formatDuration, getUntitled } from "@/lib/timeline/format";
import styles from "./BookingDetailsPanel.module.css";
import type { BookingDetailsPanelProps } from "./BookingDetailsPanel.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function BookingDetailsPanel({
  booking,
  isLocked,
  onClose,
  onPrevious,
  onNext,
  onEdit,
  onDelete,
  onEnd,
  className,
}: BookingDetailsPanelProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const { date, start, end, title = getUntitled(locale), description } = booking;
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    return () => {
      if (document.activeElement === document.body) {
        opener?.focus({ preventScroll: true });
      }
    };
  }, [opener]);

  // Pointer events, not "click": they also arrive for a tap on bare page in iOS,
  // and a swipe that scrolls the page ends in "pointercancel" instead.
  useEffect(() => {
    let isOutside = false;
    // Confirmations over the panel are dialogs of their own, not "outside".
    const check = ({ target }: Event) =>
      !ref.current?.contains(target as Node) && !(target as Element).closest("dialog");
    const handleDown = (event: Event) => {
      isOutside = check(event);
    };
    const handleUp = (event: Event) => {
      if (isOutside && check(event)) onClose();
      isOutside = false;
    };
    document.addEventListener("pointerdown", handleDown, true);
    document.addEventListener("pointerup", handleUp, true);
    return () => {
      document.removeEventListener("pointerdown", handleDown, true);
      document.removeEventListener("pointerup", handleUp, true);
    };
  }, [onClose]);

  function handleKeyDown(event: KeyboardEvent) {
    const action = { Escape: onClose, ArrowLeft: onPrevious, ArrowRight: onNext }[
      event.key
    ];
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  }

  return (
    // The key handler only serves the dialog it is on.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={ref}
      className={clsx(styles.root, className)}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <IconButton
          label={t.close}
          variant="ghost"
          icon={<X aria-hidden size={20} />}
          onClick={onClose}
        />
      </div>
      <div className={styles.details}>
        <Text color="secondary">
          {formatDay(date, locale)}, {start}–{end} ·{" "}
          {formatDuration(toMinutes(end) - toMinutes(start), locale)}
        </Text>
        {description && (
          // Focusable so that the keyboard can scroll it; a new one per booking,
          // so that it starts from the top.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          <p key={booking.id} className={styles.description} tabIndex={0}>
            <Text>{description}</Text>
          </p>
        )}
      </div>
      {(!isLocked || onEnd) && (
        <div className={styles.actions}>
          {!isLocked && (
            <>
              <Button
                label={t.edit}
                variant="primary"
                icon={<Pencil aria-hidden size={20} />}
                onClick={() => onEdit(booking)}
              />
              <Button
                label={t.delete}
                variant="destructive"
                icon={<Trash2 aria-hidden size={20} />}
                onClick={() => onDelete(booking)}
              />
            </>
          )}
          {onEnd && (
            <Button
              label={t.end}
              icon={<CircleStop aria-hidden size={20} />}
              onClick={() => onEnd(booking)}
            />
          )}
        </div>
      )}
      <span className={clsx(styles.arrow, styles.previous)}>
        <IconButton
          label={t.previous}
          size="sm"
          elevation="med"
          icon={<ChevronLeft aria-hidden size={20} />}
          isDisabled={!onPrevious}
          onClick={onPrevious}
        />
      </span>
      <span className={clsx(styles.arrow, styles.next)}>
        <IconButton
          label={t.next}
          size="sm"
          elevation="med"
          icon={<ChevronRight aria-hidden size={20} />}
          isDisabled={!onNext}
          onClick={onNext}
        />
      </span>
    </div>
  );
}
