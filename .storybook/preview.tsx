import type { Preview } from "@storybook/nextjs-vite";
import { DEFAULT_LOCALE, LOCALES } from "../src/i18n/config";
import { worker } from "../src/mocks/browser";
import { db } from "../src/mocks/db";
import { mockScenarios } from "../src/mocks/scenarios";
import { AppProviders } from "../src/providers/AppProviders";
import "../src/app/globals.css";

const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        items: LOCALES.map((value) => ({ value, title: value.toUpperCase() })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: DEFAULT_LOCALE },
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
    (Story, { globals }) => (
      <AppProviders locale={globals.locale}>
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
