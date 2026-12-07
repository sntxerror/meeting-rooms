import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { addDays, toISODate } from "@/domain/booking/time";
import { BookingFormDialog } from "./BookingFormDialog";

/** The form validates against the real clock, so stories use a coming date. */
const tomorrow = toISODate(addDays(new Date(), 1));

const meta = {
  title: "Dialogs/BookingFormDialog",
  component: BookingFormDialog,
  tags: ["autodocs"],
  args: {
    initial: { date: tomorrow, start: "12:00", end: "13:00" },
    isInline: true,
    onClose: fn(),
    onSaved: fn(),
    onSettled: fn(),
  },
} satisfies Meta<typeof BookingFormDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Edit: Story = {
  args: {
    bookingId: "seed-demo",
    onDelete: fn(),
    initial: {
      date: tomorrow,
      start: "14:00",
      end: "15:30",
      title: "Client demo",
      description: "Show the current build and collect feedback.",
    },
  },
};

export const InvalidInput: Story = {
  args: { initial: { date: tomorrow, start: "08:00", end: "18:30" } },
};

export const Modal: Story = {
  args: { isInline: false },
  tags: ["!autodocs"],
};
