import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { http, HttpResponse } from "msw/http";
import { worker } from "@/mocks/browser";
import { mockScenarios } from "@/mocks/scenarios";
import { BookingScheduler } from "./BookingScheduler";

const meta = {
  title: "Screens/BookingScheduler",
  component: BookingScheduler,
} satisfies Meta<typeof BookingScheduler>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Today: Story = {};

export const ServerError: Story = {
  beforeEach() {
    worker.use(
      http.get("*/api/bookings", () =>
        HttpResponse.json(
          { message: "Service temporarily unavailable" },
          { status: 500 },
        ),
      ),
    );
  },
};

export const SurpriseConflict: Story = {
  beforeEach() {
    mockScenarios.conflictOnNextWrite();
  },
};
