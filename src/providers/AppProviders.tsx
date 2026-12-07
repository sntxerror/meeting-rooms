"use client";

import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { LinkProvider } from "@astryxdesign/core/Link";
import ruRU from "@astryxdesign/core/locales/ru-RU.generated.js";
import { Theme } from "@astryxdesign/core/theme";
import Link from "next/link";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, INTL_LOCALES, type Locale } from "@/i18n/config";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { mroomsTheme } from "@/theme/mrooms";

// Astryx ships English as its fallback, so only Russian needs a catalogue.
const ASTRYX_MESSAGES = { [INTL_LOCALES.ru]: ruRU };

export function AppProviders({
  locale = DEFAULT_LOCALE,
  children,
}: {
  locale?: Locale;
  children: ReactNode;
}) {
  return (
    <LocaleProvider locale={locale}>
      <InternationalizationProvider
        locale={INTL_LOCALES[locale]}
        messages={ASTRYX_MESSAGES}
      >
        <Theme theme={mroomsTheme}>
          <LinkProvider component={Link}>{children}</LinkProvider>
        </Theme>
      </InternationalizationProvider>
    </LocaleProvider>
  );
}
