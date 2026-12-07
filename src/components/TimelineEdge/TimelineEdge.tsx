"use client";

import { Button } from "@astryxdesign/core/Button";
import { clsx } from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EDGE_WIDTH } from "@/lib/timeline/scale";
import { TimelineEdgeSide } from "./TimelineEdge.enums";
import styles from "./TimelineEdge.module.css";
import type { TimelineEdgeProps } from "./TimelineEdge.types";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function TimelineEdge({ side, onClick, className }: TimelineEdgeProps) {
  const t = useMessages(messages);
  const isPast = side === TimelineEdgeSide.Past;
  const Icon = isPast ? ChevronLeft : ChevronRight;

  return (
    <div className={clsx(styles.root, className)} style={{ width: EDGE_WIDTH }}>
      <Button
        label={isPast ? t.past : t.future}
        icon={<Icon aria-hidden size={20} />}
        onClick={onClick}
      />
    </div>
  );
}
