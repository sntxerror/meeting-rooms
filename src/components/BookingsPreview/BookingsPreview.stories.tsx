import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { http, HttpResponse } from "msw/http";
import { worker } from "@/mocks/browser";
import { BookingsPreview } from "./BookingsPreview";

const meta = {
  title: "Components/BookingsPreview",
  component: BookingsPreview,
} satisfies Meta<typeof BookingsPreview>;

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
