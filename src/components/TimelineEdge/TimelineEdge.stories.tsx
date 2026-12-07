import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { TimelineEdge } from "./TimelineEdge";
import { TimelineEdgeSide } from "./TimelineEdge.enums";

const meta = {
  title: "Timeline/TimelineEdge",
  component: TimelineEdge,
  tags: ["autodocs"],
  args: { side: TimelineEdgeSide.Past, onClick: fn() },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", height: "11rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimelineEdge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Past: Story = {};

export const Future: Story = { args: { side: TimelineEdgeSide.Future } };
