const dayFormat = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  day: "numeric",
  month: "long",
});

export function formatDay(date: string): string {
  return dayFormat.format(new Date(`${date}T00:00`));
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} ч`, rest && `${rest} мин`].filter(Boolean).join(" ");
}

export const UNTITLED = "Без названия";

/**
 * One-line preview of a description, cut at a word boundary with an ellipsis.
 * Counts code points, so emoji are never split.
 */
export function toExcerpt(text: string | undefined, maxLength = 80): string {
  const characters = Array.from((text ?? "").replace(/\s+/g, " ").trim());
  if (characters.length <= maxLength) return characters.join("");

  const cut = characters.slice(0, maxLength).join("");
  const lastSpace = cut.lastIndexOf(" ");
  const words = lastSpace > cut.length / 2 ? cut.slice(0, lastSpace) : cut;
  return `${words.replace(/[\s.,;:!?—–-]+$/, "")}…`;
}
