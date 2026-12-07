import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { CreateBookingFab } from "./CreateBookingFab";

const meta = {
  title: "Timeline/CreateBookingFab",
  component: CreateBookingFab,
  tags: ["autodocs"],
  args: { onClick: fn() },
  // Pinned to the viewport corner, so each story needs its own frame.
  parameters: { docs: { story: { inline: false, iframeHeight: 120 } } },
} satisfies Meta<typeof CreateBookingFab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
