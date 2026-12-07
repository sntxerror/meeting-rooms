import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { db } from "@/mocks/db";
import { server } from "@/mocks/node";
import { mockScenarios } from "@/mocks/scenarios";

// jsdom does not implement modal dialogs; toggling `open` is enough for tests.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  db.reset();
  mockScenarios.reset();
});

afterAll(() => server.close());
