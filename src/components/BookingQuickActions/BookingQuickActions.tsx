import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { CircleStop, Pencil, Trash2 } from "lucide-react";
import { toMinutes } from "@/domain/booking/time";
import { formatDay, formatDuration, getUntitled } from "@/lib/timeline/format";
import styles from "./BookingQuickActions.module.css";
import type { BookingQuickActionsProps } from "./BookingQuickActions.types";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function BookingQuickActions({
  booking,
  isLocked,
  onEdit,
  onDelete,
  onEnd,
  className,
}: BookingQuickActionsProps) {
  const locale = useLocale();
  const t = useMessages(messages);
  const { date, start, end, title = getUntitled(locale), description } = booking;

  return (
    <div className={clsx(styles.root, className)}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <Text weight="semibold">{title}</Text>
          <Text type="supporting" color="secondary">
            {formatDay(date, locale)}, {start}–{end} ·{" "}
            {formatDuration(toMinutes(end) - toMinutes(start), locale)}
          </Text>
        </div>
        {!isLocked && (
          <div className={styles.actions}>
            <IconButton
              label={t.edit}
              tooltip={t.edit}
              variant="ghost"
              size="sm"
              icon={<Pencil aria-hidden size={16} />}
              onClick={() => onEdit(booking)}
            />
            <IconButton
              label={t.delete}
              tooltip={t.delete}
              variant="ghost"
              size="sm"
              icon={<Trash2 aria-hidden size={16} />}
              onClick={() => onDelete(booking)}
            />
          </div>
        )}
      </div>
      {description && (
        <p className={styles.description}>
          <Text type="supporting">{description}</Text>
        </p>
      )}
      {onEnd && (
        <Button
          label={t.end}
          icon={<CircleStop aria-hidden size={16} />}
          onClick={() => onEnd(booking)}
        />
      )}
    </div>
  );
}
