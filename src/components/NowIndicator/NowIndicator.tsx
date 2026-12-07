import { clsx } from "clsx";
import styles from "./NowIndicator.module.css";
import type { NowIndicatorProps } from "./NowIndicator.types";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages, format } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function NowIndicator({ x, time, className }: NowIndicatorProps) {
  const t = useMessages(messages);
  return (
    <div className={clsx(styles.line, className)} style={{ left: x }}>
      <time className={styles.label} dateTime={time} aria-label={format(t.now, { time })}>
        {time}
      </time>
    </div>
  );
}
