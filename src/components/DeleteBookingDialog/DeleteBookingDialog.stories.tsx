import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { upcoming } from "@/test/fixtures";
import { DeleteBookingDialog } from "./DeleteBookingDialog";

const meta = {
  title: "Dialogs/DeleteBookingDialog",
  component: DeleteBookingDialog,
  tags: ["autodocs"],
  args: { booking: upcoming, isInline: true, onCancel: fn(), onConfirm: fn() },
} satisfies Meta<typeof DeleteBookingDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirm: Story = {};

export const Deleting: Story = { args: { isDeleting: true } };
