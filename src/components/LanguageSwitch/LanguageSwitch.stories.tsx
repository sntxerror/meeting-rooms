import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LanguageSwitch } from "./LanguageSwitch";

const meta = {
  title: "Components/LanguageSwitch",
  component: LanguageSwitch,
  parameters: { nextjs: { navigation: { pathname: "/ru/" } } },
} satisfies Meta<typeof LanguageSwitch>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
