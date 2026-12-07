import type { Preview } from "@storybook/nextjs-vite";
import { worker } from "../src/mocks/browser";
import { db } from "../src/mocks/db";
import { mockScenarios } from "../src/mocks/scenarios";
import { AppProviders } from "../src/providers/AppProviders";
import "../src/app/globals.css";

const preview: Preview = {
  // Same mock API as the app; stories override it with `worker.use()`.
  async beforeAll() {
    await worker.start({
      serviceWorker: { url: "./mockServiceWorker.js" },
      onUnhandledFrame: "bypass",
      quiet: true,
    });
  },
  beforeEach() {
    db.reset();
    mockScenarios.reset();
    return () => worker.resetHandlers();
  },
  decorators: [
    (Story) => (
      <AppProviders>
        <Story />
      </AppProviders>
    ),
  ],
  parameters: {
    nextjs: { appDirectory: true },
    a11y: { test: "error" },
  },
};

export default preview;
