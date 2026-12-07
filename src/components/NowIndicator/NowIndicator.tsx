import { clsx } from "clsx";
import styles from "./NowIndicator.module.css";
import type { NowIndicatorProps } from "./NowIndicator.types";

export function NowIndicator({ x, time, className }: NowIndicatorProps) {
  return (
    <div className={clsx(styles.line, className)} style={{ left: x }}>
      <time className={styles.label} dateTime={time} aria-label={`Сейчас ${time}`}>
        {time}
      </time>
    </div>
  );
}
