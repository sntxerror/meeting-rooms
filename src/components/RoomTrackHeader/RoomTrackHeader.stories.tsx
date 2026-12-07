import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ROOM_NAME } from "@/domain/booking/booking.constants";
import { RoomState } from "@/domain/booking/booking.enums";
import { RoomTrackHeader } from "./RoomTrackHeader";

const meta = {
  title: "Timeline/RoomTrackHeader",
  component: RoomTrackHeader,
  tags: ["autodocs"],
  args: { name: ROOM_NAME, status: { state: RoomState.Free, until: "14:00" } },
} satisfies Meta<typeof RoomTrackHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Free: Story = {};

export const Busy: Story = {
  args: { status: { state: RoomState.Busy, until: "13:00" } },
};

export const Closed: Story = { args: { status: { state: RoomState.Closed } } };

export const Unknown: Story = { args: { status: undefined } };
