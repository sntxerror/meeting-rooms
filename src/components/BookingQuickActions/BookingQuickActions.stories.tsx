import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { upcoming } from "@/test/fixtures";
import { BookingQuickActions } from "./BookingQuickActions";

const meta = {
  title: "Timeline/BookingQuickActions",
  component: BookingQuickActions,
  tags: ["autodocs"],
  args: { booking: upcoming, isLocked: false, onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof BookingQuickActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editable: Story = {};

export const Locked: Story = { args: { isLocked: true } };

export const InProgress: Story = { args: { isLocked: true, onEnd: fn() } };

export const NoTitleOrDescription: Story = {
  args: { booking: { ...upcoming, title: undefined, description: undefined } },
};
