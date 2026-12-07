"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Spinner } from "@astryxdesign/core/Spinner";
import { useEffect, useState, type ReactNode } from "react";
import { IS_API_MOCKING_ENABLED } from "@/api/config";
import { startMockWorker } from "@/mocks/start";

/**
 * Holds back the app until the mock API can answer. It also keeps
 * "today"-dependent UI out of the HTML prerendered at build time.
 */
export function MockApiGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");

  useEffect(() => {
    const ready = IS_API_MOCKING_ENABLED ? startMockWorker() : Promise.resolve();
    ready.then(
      () => setState("ready"),
      () => setState("failed"),
    );
  }, []);

  if (state === "pending") return <Spinner size="lg" aria-label="Загрузка" />;

  if (state === "failed") {
    return (
      <Banner
        status="error"
        title="Не удалось запустить mock API"
        description="Браузеру нужна поддержка Service Worker (HTTPS или localhost)."
      />
    );
  }

  return children;
}
