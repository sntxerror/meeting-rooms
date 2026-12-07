import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ApiError } from "@/api/errors";
import scheduler from "@/components/BookingScheduler/en.json";
import { rangeAround } from "@/lib/timeline/range";
import { windowAround } from "@/lib/timeline/scale";
import { NOW, TODAY } from "@/test/clock.constants";
import { seedBookings } from "@/test/fixtures";
import { BookingTimeline } from "./BookingTimeline";

const days = Object.fromEntries(
  windowAround(TODAY).map((date) => [
    date,
    {
      bookings: seedBookings.filter((booking) => booking.date === date),
      error: null,
      isLoading: false,
    },
  ]),
);

const meta = {
  title: "Timeline/BookingTimeline",
  component: BookingTimeline,
  tags: ["autodocs"],
  args: {
    roomName: scheduler.roomName,
    range: rangeAround(TODAY),
    days,
    now: NOW,
    scrollRequest: { date: TODAY, key: 0 },
    onVisibleDateChange: fn(),
    onShowDate: fn(),
    onRetry: fn(),
    onCreate: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onEnd: fn(),
    onMove: fn(),
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof BookingTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithBookings: Story = {};

export const Loading: Story = {
  args: {
    days: Object.fromEntries(
      windowAround(TODAY).map((date) => [
        date,
        { bookings: [], error: null, isLoading: true },
      ]),
    ),
  },
};

export const LoadError: Story = {
  args: {
    days: Object.fromEntries(
      windowAround(TODAY).map((date) => [
        date,
        { bookings: [], error: new ApiError("Unavailable", 503), isLoading: false },
      ]),
    ),
  },
};

export const ReadOnly: Story = { args: { onMove: undefined } };
