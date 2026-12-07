import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { planning, upcoming } from "@/test/fixtures";
import { BookingDetailsPanel } from "./BookingDetailsPanel";

const meta = {
  title: "Timeline/BookingDetailsPanel",
  component: BookingDetailsPanel,
  tags: ["autodocs"],
  args: {
    booking: upcoming,
    isLocked: false,
    onClose: fn(),
    onPrevious: fn(),
    onNext: fn(),
    onEdit: fn(),
    onDelete: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", width: "22rem", height: "21rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BookingDetailsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Upcoming: Story = {};

export const InProgress: Story = {
  args: { booking: planning, isLocked: true, onEnd: fn() },
};

export const Past: Story = { args: { isLocked: true } };

export const LongDescription: Story = {
  args: {
    booking: {
      ...upcoming,
      description: "Agenda, open questions and follow-ups. ".repeat(20),
    },
  },
};

/** No earlier meeting to go to. */
export const First: Story = { args: { onPrevious: undefined } };
