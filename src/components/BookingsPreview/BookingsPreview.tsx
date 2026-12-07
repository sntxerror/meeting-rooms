"use client";

import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { Card } from "@astryxdesign/core/Card";
import { DateInput } from "@astryxdesign/core/DateInput";
import { useState } from "react";
import { BookingList } from "@/components/BookingList";
import { BookingListStatus } from "@/components/BookingList/BookingList.enums";
import { toISODate } from "@/domain/booking/time";
import { useBookings } from "@/hooks/useBookings";
import { getErrorMessage } from "@/i18n/errorMessages";
import styles from "./BookingsPreview.module.css";
import type { BookingsPreviewProps } from "./BookingsPreview.types";

/** Read-only prototype: proves UI → API client → mock server end to end. */
export function BookingsPreview({ initialDate }: BookingsPreviewProps) {
  const today = toISODate(new Date());
  const [date, setDate] = useState(initialDate ?? today);
  const { bookings, error, isLoading, reload } = useBookings(date);

  const status = isLoading
    ? BookingListStatus.Loading
    : error
      ? BookingListStatus.Error
      : BookingListStatus.Ready;

  return (
    <section className={styles.root} aria-label="Брони на выбранную дату">
      <div className={styles.toolbar}>
        <div className={styles.date}>
          <DateInput
            label="Дата"
            value={date as ISODateString}
            onChange={(value) => setDate(value ?? today)}
            weekStartsOn="mon"
            width="100%"
          />
        </div>
        <Button label="Сегодня" onClick={() => setDate(today)} />
      </div>
      <Card padding={2}>
        <BookingList
          status={status}
          bookings={bookings}
          errorMessage={error ? getErrorMessage(error) : undefined}
          onRetry={reload}
        />
      </Card>
    </section>
  );
}
