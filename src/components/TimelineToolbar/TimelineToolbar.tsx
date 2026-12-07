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
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function TimelineToolbar({
  date,
  today,
  onDateChange,
  onCreate,
  className,
}: TimelineToolbarProps) {
  const t = useMessages(messages);
  const isCompact = useMediaQuery(COMPACT_QUERY);

  return (
    <div className={clsx(styles.root, className)}>
      <div className={styles.date}>
        <DateInput
          label={t.date}
          isLabelHidden
          value={date as ISODateString}
          onChange={(value) => value && onDateChange(value)}
          weekStartsOn="mon"
          width="100%"
        />
      </div>
      <div className={styles.navigation}>
        <IconButton
          label={t.previousDay}
          tooltip={t.previousDay}
          icon={<ChevronLeft aria-hidden size={20} />}
          onClick={() => onDateChange(shiftDate(date, -1))}
        />
        <Button label={t.today} onClick={() => onDateChange(today)} />
        <IconButton
          label={t.nextDay}
          tooltip={t.nextDay}
          icon={<ChevronRight aria-hidden size={20} />}
          onClick={() => onDateChange(shiftDate(date, 1))}
        />
      </div>
      {isCompact ? (
        <CreateBookingFab onClick={onCreate} />
      ) : (
        <div className={styles.create}>
          <Button
            label={t.create}
            variant="primary"
            icon={<Plus aria-hidden size={20} />}
            onClick={onCreate}
          />
        </div>
      )}
    </div>
  );
}
