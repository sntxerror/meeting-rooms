"use client";

import { IconButton } from "@astryxdesign/core/IconButton";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
import styles from "./CreateBookingFab.module.css";
import type { CreateBookingFabProps } from "./CreateBookingFab.types";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function CreateBookingFab({ onClick, className }: CreateBookingFabProps) {
  const t = useMessages(messages);
  return (
    <div className={clsx(styles.root, className)}>
      <IconButton
        label={t.label}
        variant="primary"
        size="lg"
        elevation="high"
        icon={<Plus aria-hidden size={28} />}
        onClick={onClick}
      />
    </div>
  );
}
