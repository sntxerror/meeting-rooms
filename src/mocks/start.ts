import { BASE_PATH } from "@/api/config";
import { mockScenarios } from "./scenarios";

let started: Promise<unknown> | undefined;

/** Memoised: `worker.start()` throws when called twice (e.g. in Strict Mode). */
export function startMockWorker(): Promise<unknown> {
  // `msw/browser` cannot be resolved for Node. This branch lets the bundler drop
  // the import from the prerender build, so keep it a plain `typeof window` check.
  if (typeof window !== "undefined") {
    // Demo switch: `?mock=conflict` makes the first create or move return 409.
    if (
      !started &&
      new URLSearchParams(window.location.search).get("mock") === "conflict"
    ) {
      mockScenarios.conflictOnNextWrite();
    }
    started ??= import("./browser").then(({ worker }) =>
      worker.start({
        serviceWorker: { url: `${BASE_PATH}/mockServiceWorker.js` },
        onUnhandledFrame: "bypass",
      }),
    );
  }
  return started ?? Promise.resolve();
}
