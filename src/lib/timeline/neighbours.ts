import type { Booking } from "@/domain/booking/booking.types";

const startOf = ({ date, start }: Booking) => `${date}T${start}`;

export function getNeighbours(
  bookings: readonly Booking[],
  current: Booking,
): { previous?: Booking; next?: Booking } {
  const others = bookings
    .filter(({ id }) => id !== current.id)
    .sort((a, b) => startOf(a).localeCompare(startOf(b)));

  return {
    previous: others.filter((booking) => startOf(booking) < startOf(current)).at(-1),
    next: others.find((booking) => startOf(booking) > startOf(current)),
  };
}
