import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { db } from "@/mocks/db";
import { server } from "@/mocks/node";
import { mockScenarios } from "@/mocks/scenarios";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  db.reset();
  mockScenarios.reset();
});

afterAll(() => server.close());
