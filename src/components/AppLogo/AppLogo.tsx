import { clsx } from "clsx";
import styles from "./AppLogo.module.css";
import type { AppLogoProps } from "./AppLogo.types";

export function AppLogo({ className }: AppLogoProps) {
  return (
    <span className={clsx(styles.root, className)}>
      <span className={styles.mark} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M8 2v4M16 2v4M3.5 9.5h17" />
          <rect x="3.5" y="4" width="17" height="17.5" rx="3" />
          <path d="M9 21.5V14a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7.5M13 17.5h.01" />
        </svg>
      </span>
      mrooms
    </span>
  );
}
