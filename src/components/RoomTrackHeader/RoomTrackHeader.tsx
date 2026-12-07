import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { RoomState } from "@/domain/booking/booking.enums";
import type { RoomStatus } from "@/domain/booking/booking.types";
import styles from "./RoomTrackHeader.module.css";
import type { RoomTrackHeaderProps } from "./RoomTrackHeader.types";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

function describe(status: RoomStatus, t: (typeof messages)["en"]) {
  if (status.state === RoomState.Closed) {
    return { variant: "neutral" as const, text: t.closed };
  }
  return status.state === RoomState.Busy
    ? { variant: "error" as const, text: format(t.busy, { time: status.until }) }
    : { variant: "success" as const, text: format(t.free, { time: status.until }) };
}

export function RoomTrackHeader({ name, status, className }: RoomTrackHeaderProps) {
  const t = useMessages(messages);
  const current = status && describe(status, t);

  return (
    <div className={clsx(styles.root, className)}>
      <Text weight="semibold">{name}</Text>
      {current && (
        <span className={styles.status}>
          <StatusDot
            variant={current.variant}
            label={current.text}
            isPulsing={status.state === RoomState.Busy}
          />
          <Text color="secondary">{current.text}</Text>
        </span>
      )}
    </div>
  );
}
