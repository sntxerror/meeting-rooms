import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const dictionaries = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith("en.json"))
  .map((path) => dirname(join("src", path)));

const read = (folder: string, locale: string): Record<string, string> =>
  JSON.parse(readFileSync(join(folder, `${locale}.json`), "utf8"));

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("dictionaries", () => {
  it.each(dictionaries)("%s has the same keys and placeholders", (folder) => {
    const en = read(folder, "en");
    const ru = read(folder, "ru");

    expect(Object.keys(ru).sort()).toEqual(Object.keys(en).sort());
    for (const [key, text] of Object.entries(en)) {
      expect(placeholders(ru[key]!), key).toEqual(placeholders(text));
    }
  });
});
