import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppLogo } from "./AppLogo";

const meta = {
  title: "Layout/AppLogo",
  component: AppLogo,
  tags: ["autodocs"],
} satisfies Meta<typeof AppLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
