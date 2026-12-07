"use client";

import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { DateInput } from "@astryxdesign/core/DateInput";
import { IconButton } from "@astryxdesign/core/IconButton";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { clsx } from "clsx";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CreateBookingFab } from "@/components/CreateBookingFab";
import { shiftDate } from "@/domain/booking/time";
import { COMPACT_QUERY } from "@/lib/media";
import styles from "./TimelineToolbar.module.css";
import type { TimelineToolbarProps } from "./TimelineToolbar.types";

export function TimelineToolbar({
  date,
  today,
  onDateChange,
  onCreate,
  className,
}: TimelineToolbarProps) {
  const isCompact = useMediaQuery(COMPACT_QUERY);

  return (
    <div className={clsx(styles.root, className)}>
      <div className={styles.date}>
        <DateInput
          label="Дата"
          isLabelHidden
          value={date as ISODateString}
          onChange={(value) => value && onDateChange(value)}
          weekStartsOn="mon"
          width="100%"
        />
      </div>
      <div className={styles.navigation}>
        <IconButton
          label="Предыдущий день"
          tooltip="Предыдущий день"
          icon={<ChevronLeft aria-hidden size={20} />}
          onClick={() => onDateChange(shiftDate(date, -1))}
        />
        <Button label="Сегодня" onClick={() => onDateChange(today)} />
        <IconButton
          label="Следующий день"
          tooltip="Следующий день"
          icon={<ChevronRight aria-hidden size={20} />}
          onClick={() => onDateChange(shiftDate(date, 1))}
        />
      </div>
      {isCompact ? (
        <CreateBookingFab onClick={onCreate} />
      ) : (
        <div className={styles.create}>
          <Button
            label="Новая бронь"
            variant="primary"
            icon={<Plus aria-hidden size={20} />}
            onClick={onCreate}
          />
        </div>
      )}
    </div>
  );
}
