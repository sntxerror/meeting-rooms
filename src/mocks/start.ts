import { BASE_PATH } from "@/api/config";

let started: Promise<unknown> | undefined;

/** Memoised: `worker.start()` throws when called twice (e.g. in Strict Mode). */
export function startMockWorker(): Promise<unknown> {
  // `msw/browser` cannot be resolved for Node. This branch lets the bundler drop
  // the import from the prerender build, so keep it a plain `typeof window` check.
  if (typeof window !== "undefined") {
    started ??= import("./browser").then(({ worker }) =>
      worker.start({
        serviceWorker: { url: `${BASE_PATH}/mockServiceWorker.js` },
        onUnhandledFrame: "bypass",
      }),
    );
  }
  return started ?? Promise.resolve();
}
