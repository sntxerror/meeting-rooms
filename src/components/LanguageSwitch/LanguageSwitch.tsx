"use client";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";
import { usePathname, useRouter } from "next/navigation";
import { isLocale, LOCALES } from "@/i18n/config";
import { useLocale, useMessages } from "@/i18n/LocaleProvider";
import { defineMessages } from "@/i18n/messages";
import { saveLocale } from "@/i18n/preference";
import en from "./en.json";
import ru from "./ru.json";

const messages = defineMessages({ en, ru });

export function LanguageSwitch() {
  const t = useMessages(messages);
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(next: string) {
    if (!isLocale(next)) return;
    saveLocale(next);
    const path = pathname.replace(/^\/[^/]*/, `/${next}`);
    router.replace(`${path}${window.location.search}`, { scroll: false });
  }

  return (
    <SegmentedControl label={t.label} value={locale} onChange={handleChange} size="sm">
      {LOCALES.map((value) => (
        <SegmentedControlItem key={value} value={value} label={value.toUpperCase()} />
      ))}
    </SegmentedControl>
  );
}
