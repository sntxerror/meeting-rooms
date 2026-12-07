"use client";

import { Link } from "@astryxdesign/core/Link";
import { clsx } from "clsx";
import { useId, useState } from "react";
import styles from "./TimelineLegend.module.css";
import type { TimelineLegendProps } from "./TimelineLegend.types";

const ITEMS = [
  ["free", "Свободно"],
  ["off", "Нерабочее время"],
  ["upcoming", "Предстоящая бронь"],
  ["ongoing", "Идёт сейчас"],
  ["past", "Прошедшая"],
  ["now", "Текущее время"],
] as const;

export function TimelineLegend({
  isDefaultOpen = false,
  className,
}: TimelineLegendProps) {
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
        {isOpen ? "Скрыть легенду" : "Показать легенду"}
      </Link>
      <ul id={listId} className={styles.list} aria-label="Обозначения" hidden={!isOpen}>
        {ITEMS.map(([kind, label]) => (
          <li key={kind} className={styles.item}>
            <span className={clsx(styles.swatch, styles[kind])} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
