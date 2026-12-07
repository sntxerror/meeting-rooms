import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { List, ListItem } from "@astryxdesign/core/List";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { CalendarOff, RotateCw } from "lucide-react";
import { BookingListStatus } from "./BookingList.enums";
import styles from "./BookingList.module.css";
import type { BookingListProps } from "./BookingList.types";

export function BookingList({
  status,
  bookings,
  errorMessage,
  onRetry,
  className,
}: BookingListProps) {
  if (status === BookingListStatus.Loading) {
    return (
      <div className={clsx(styles.root, styles.centered, className)}>
        <Spinner size="lg" aria-label="Загрузка броней" />
      </div>
    );
  }

  if (status === BookingListStatus.Error) {
    return (
      <div className={clsx(styles.root, className)}>
        <Banner
          status="error"
          title="Не удалось загрузить брони"
          description={errorMessage}
          endContent={
            onRetry && (
              <Button
                label="Повторить"
                icon={<RotateCw aria-hidden size={16} />}
                onClick={onRetry}
              />
            )
          }
        />
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className={clsx(styles.root, styles.centered, className)}>
        <EmptyState
          title="Броней нет"
          description="На выбранную дату переговорная свободна."
          icon={<CalendarOff size={32} />}
        />
      </div>
    );
  }

  return (
    <div className={clsx(styles.root, className)}>
      <List hasDividers>
        {bookings.map((booking) => (
          <ListItem
            key={booking.id}
            label={booking.title ?? "Без названия"}
            startContent={
              <span className={styles.time}>
                <Text weight="semibold">
                  {booking.start}–{booking.end}
                </Text>
              </span>
            }
          />
        ))}
      </List>
    </div>
  );
}
