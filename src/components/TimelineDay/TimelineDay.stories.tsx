import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ApiError } from "@/api/errors";
import { NOW, TODAY, TOMORROW } from "@/test/clock.constants";
import { seedBookings, upcoming } from "@/test/fixtures";
import { TimelineDay } from "./TimelineDay";

const on = (date: string) => ({
  bookings: seedBookings.filter((booking) => booking.date === date),
  error: null,
  isLoading: false,
});

const meta = {
  title: "Timeline/TimelineDay",
  component: TimelineDay,
  tags: ["autodocs"],
  args: {
    date: TODAY,
    day: on(TODAY),
    now: NOW,
    onRetry: fn(),
    onCreate: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onDragStart: fn(),
  },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      // Focusable, so the wide day can be scrolled by keyboard.
      <div
        role="region"
        aria-label="One day of the timeline"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        style={{ overflowX: "auto" }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimelineDay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Today: Story = {};

export const FutureDay: Story = { args: { date: TOMORROW, day: on(TOMORROW) } };

export const Empty: Story = {
  args: { date: TOMORROW, day: { bookings: [], error: null, isLoading: false } },
};

export const Loading: Story = {
  args: { day: { bookings: [], error: null, isLoading: true } },
};

export const LoadError: Story = {
  args: {
    day: { bookings: [], error: new ApiError("Unavailable", 503), isLoading: false },
  },
};

export const DropAllowed: Story = {
  args: {
    draggedId: "seed-wrapup",
    dragPreview: { target: { ...upcoming, start: "15:15", end: "15:45" } },
  },
};

export const DropRejected: Story = {
  args: {
    draggedId: "seed-wrapup",
    dragPreview: {
      target: { ...upcoming, start: "12:15", end: "12:45" },
      problem: "This time overlaps another booking",
    },
  },
};
