import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { CircleStop, Pencil, Trash2 } from "lucide-react";
import { toMinutes } from "@/domain/booking/time";
import { formatDay, formatDuration, UNTITLED } from "@/lib/timeline/format";
import styles from "./BookingQuickActions.module.css";
import type { BookingQuickActionsProps } from "./BookingQuickActions.types";

export function BookingQuickActions({
  booking,
  isLocked,
  onEdit,
  onDelete,
  onEnd,
  className,
}: BookingQuickActionsProps) {
  const { date, start, end, title = UNTITLED, description } = booking;

  return (
    <div className={clsx(styles.root, className)}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <Text weight="semibold">{title}</Text>
          <Text type="supporting" color="secondary">
            {formatDay(date)}, {start}–{end} ·{" "}
            {formatDuration(toMinutes(end) - toMinutes(start))}
          </Text>
        </div>
        {!isLocked && (
          <div className={styles.actions}>
            <IconButton
              label="Редактировать"
              tooltip="Редактировать"
              variant="ghost"
              size="sm"
              icon={<Pencil aria-hidden size={16} />}
              onClick={() => onEdit(booking)}
            />
            <IconButton
              label="Удалить"
              tooltip="Удалить"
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
          label="Отменить встречу"
          icon={<CircleStop aria-hidden size={16} />}
          onClick={() => onEnd(booking)}
        />
      )}
    </div>
  );
}
