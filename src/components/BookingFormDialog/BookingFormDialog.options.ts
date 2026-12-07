import type { TimeOption } from "@/domain/booking/booking.types";

/**
 * Dropdown entries for a time field. A current value off the 15-minute grid,
 * e.g. from the API, is added so that it still shows.
 */
export function toSelectorOptions(options: TimeOption[], current: string) {
  const isListed = !current || options.some(({ time }) => time === current);
  const all = isListed ? options : [...options, { time: current, isAvailable: true }];

  return all
    .toSorted((a, b) => a.time.localeCompare(b.time))
    .map(({ time, isAvailable }) => ({
      value: time,
      label: time,
      disabled: !isAvailable,
    }));
}
