import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { TODAY, YESTERDAY } from "@/test/clock.constants";
import { TimelineToolbar } from "./TimelineToolbar";

const meta = {
  title: "Timeline/TimelineToolbar",
  component: TimelineToolbar,
  tags: ["autodocs"],
  args: {
    date: TODAY,
    today: TODAY,
    onDateChange: fn(),
    onCreate: fn(),
  },
} satisfies Meta<typeof TimelineToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Today: Story = {};

export const PastDay: Story = { args: { date: YESTERDAY } };

export const Mobile: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
