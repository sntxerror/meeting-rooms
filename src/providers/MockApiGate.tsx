"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Spinner } from "@astryxdesign/core/Spinner";
import { useEffect, useState, type ReactNode } from "react";
import { IS_API_MOCKING_ENABLED } from "@/api/config";
import { useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import { startMockWorker } from "@/mocks/start";
import en from "./en.json";
import ru from "./ru.json";
import styles from "./MockApiGate.module.css";

const messages = defineMessages({ en, ru });

/**
 * Holds back the app until the mock API can answer. It also keeps
 * "today"-dependent UI out of the HTML prerendered at build time.
 */
export function MockApiGate({ children }: { children: ReactNode }) {
  const t = useMessages(messages);
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");

  useEffect(() => {
    const ready = IS_API_MOCKING_ENABLED ? startMockWorker() : Promise.resolve();
    ready.then(
      () => setState("ready"),
      () => setState("failed"),
    );
  }, []);

  if (state === "pending") {
    return (
      <div className={styles.loading}>
        <Spinner size="lg" aria-label={t.loading} />
      </div>
    );
  }

  if (state === "failed") {
    return (
      <Banner
        status="error"
        title={t.mockFailedTitle}
        description={t.mockFailedDescription}
      />
    );
  }

  return children;
}
