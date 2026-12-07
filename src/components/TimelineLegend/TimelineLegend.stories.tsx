import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TimelineLegend } from "./TimelineLegend";

const meta = {
  title: "Timeline/TimelineLegend",
  component: TimelineLegend,
  tags: ["autodocs"],
} satisfies Meta<typeof TimelineLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Collapsed: Story = {};

export const Expanded: Story = { args: { isDefaultOpen: true } };
