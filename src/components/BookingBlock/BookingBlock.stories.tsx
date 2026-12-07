import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { upcoming } from "@/test/fixtures";
import { BookingBlock } from "./BookingBlock";
import { BookingBlockStatus } from "./BookingBlock.enums";

const meta = {
  title: "Timeline/BookingBlock",
  component: BookingBlock,
  tags: ["autodocs"],
  args: {
    booking: upcoming,
    status: BookingBlockStatus.Upcoming,
    left: 16,
    width: 216,
    onEdit: fn(),
    onDelete: fn(),
    onDragStart: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: "9rem", marginBlockStart: "12rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BookingBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Upcoming: Story = {};

export const Ongoing: Story = {
  args: { status: BookingBlockStatus.Ongoing, onEnd: fn() },
};

export const Past: Story = { args: { status: BookingBlockStatus.Past } };

export const Shortest: Story = { args: { width: 72 } };

export const Untitled: Story = {
  args: { booking: { ...upcoming, title: undefined, description: undefined } },
};

export const BeingDragged: Story = { args: { isDragging: true } };
