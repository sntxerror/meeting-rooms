"use client";

import { Link } from "@astryxdesign/core/Link";
import { clsx } from "clsx";
import { useId, useState } from "react";
import styles from "./TimelineLegend.module.css";
import type { TimelineLegendProps } from "./TimelineLegend.types";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const ITEMS = ["free", "off", "upcoming", "ongoing", "past", "now"] as const;

const messages = defineMessages({ en, ru });

export function TimelineLegend({
  isDefaultOpen = false,
  className,
}: TimelineLegendProps) {
  const t = useMessages(messages);
  const [isOpen, setOpen] = useState(isDefaultOpen);
  const listId = useId();

  return (
    <div className={clsx(styles.root, className)}>
      <Link
        className={styles.toggle}
        type="supporting"
        hasUnderline
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setOpen(!isOpen)}
      >
        {isOpen ? t.hide : t.show}
      </Link>
      <ul id={listId} className={styles.list} aria-label={t.label} hidden={!isOpen}>
        {ITEMS.map((kind) => (
          <li key={kind} className={styles.item}>
            <span className={clsx(styles.swatch, styles[kind])} aria-hidden />
            {t[kind]}
          </li>
        ))}
      </ul>
    </div>
  );
}
