import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NowIndicator } from "./NowIndicator";

const meta = {
  title: "Timeline/NowIndicator",
  component: NowIndicator,
  tags: ["autodocs"],
  args: { x: 120, time: "12:00" },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: "10rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NowIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
