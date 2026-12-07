import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { NOW } from "@/test/clock.constants";
import { planning } from "@/test/fixtures";
import { EndBookingDialog } from "./EndBookingDialog";

const meta = {
  title: "Dialogs/EndBookingDialog",
  component: EndBookingDialog,
  tags: ["autodocs"],
  args: {
    booking: planning,
    now: NOW,
    isInline: true,
    onCancel: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof EndBookingDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirm: Story = {};

export const Ending: Story = { args: { isEnding: true } };
