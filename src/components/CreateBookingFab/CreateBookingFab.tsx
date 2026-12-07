"use client";

import { IconButton } from "@astryxdesign/core/IconButton";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
import styles from "./CreateBookingFab.module.css";
import type { CreateBookingFabProps } from "./CreateBookingFab.types";

export function CreateBookingFab({ onClick, className }: CreateBookingFabProps) {
  return (
    <div className={clsx(styles.root, className)}>
      <IconButton
        label="Новая бронь"
        variant="primary"
        size="lg"
        elevation="high"
        icon={<Plus aria-hidden size={28} />}
        onClick={onClick}
      />
    </div>
  );
}
