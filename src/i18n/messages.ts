import type { Locale } from "./config";

/** A key missing from `ru.json` is a type error. */
export function defineMessages<T>(messages: {
  en: T;
  ru: NoInfer<T>;
}): Record<Locale, T> {
  return messages;
}

/** Fills `{name}` placeholders. */
export function format(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    String(values[key] ?? match),
  );
}
