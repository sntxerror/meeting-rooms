import type { Booking } from "@/domain/booking/booking.types";
import { createSeedBookings } from "@/mocks/seed";
import { NOW, TODAY } from "./clock.constants";

export const seedBookings: Booking[] = createSeedBookings(NOW);

export const planning = seedBookings.find(({ id }) => id === "seed-review")!;

export const upcoming: Booking = {
  id: "upcoming",
  date: TODAY,
  start: "14:00",
  end: "15:30",
  title: "Client demo",
  description:
    "Show the current build, collect feedback and confirm the scope of the next milestone with the client team.",
};
