import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { createSeedBookings } from "@/mocks/seed";
import { toISODate } from "@/domain/booking/time";
import { BookingList } from "./BookingList";
import { BookingListStatus } from "./BookingList.enums";

const today = toISODate(new Date());
const bookings = createSeedBookings().filter(({ date }) => date === today);

const meta = {
  title: "Components/BookingList",
  component: BookingList,
  tags: ["autodocs"],
  args: { status: BookingListStatus.Ready, bookings },
} satisfies Meta<typeof BookingList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithBookings: Story = {};

export const Empty: Story = { args: { bookings: [] } };

export const Loading: Story = {
  args: { status: BookingListStatus.Loading, bookings: [] },
};

export const LoadError: Story = {
  args: {
    status: BookingListStatus.Error,
    bookings: [],
    errorMessage: "Не удалось связаться с сервером",
    onRetry: () => {},
  },
};
