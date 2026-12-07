import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { clsx } from "clsx";
import { RoomState } from "@/domain/booking/booking.enums";
import type { RoomStatus } from "@/domain/booking/booking.types";
import styles from "./RoomTrackHeader.module.css";
import type { RoomTrackHeaderProps } from "./RoomTrackHeader.types";

function describe(status: RoomStatus) {
  if (status.state === RoomState.Closed) {
    return { variant: "neutral" as const, text: "Нерабочее время" };
  }
  return status.state === RoomState.Busy
    ? { variant: "error" as const, text: `Занята до ${status.until}` }
    : { variant: "success" as const, text: `Свободна до ${status.until}` };
}

export function RoomTrackHeader({ name, status, className }: RoomTrackHeaderProps) {
  const current = status && describe(status);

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
