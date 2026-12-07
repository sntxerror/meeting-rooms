const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value);
}

export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  // Rejects impossible dates such as 2026-02-30.
  return toISODate(new Date(`${value}T00:00`)) === value;
}

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function toTime(minutes: number): string {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Local calendar date. `Date#toISOString` would shift it to UTC. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function shiftDate(date: string, days: number): string {
  return toISODate(addDays(new Date(`${date}T00:00`), days));
}

/** Calendar days from `from` to `to`, unaffected by daylight saving. */
export function diffDays(from: string, to: string): number {
  const ms = new Date(`${to}T00:00`).getTime() - new Date(`${from}T00:00`).getTime();
  return Math.round(ms / 86_400_000);
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Half-open intervals: touching boundaries do not overlap. */
export function isOverlapping(
  a: { start: string; end: string },
  b: { start: string; end: string },
): boolean {
  return toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}
