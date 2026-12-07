"use client";

import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { LinkProvider } from "@astryxdesign/core/Link";
import ruRU from "@astryxdesign/core/locales/ru-RU.generated.js";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import Link from "next/link";
import type { ReactNode } from "react";

/** Design-system context, shared by the app and Storybook. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="ru-RU" messages={{ "ru-RU": ruRU }}>
      <Theme theme={neutralTheme}>
        <LinkProvider component={Link}>{children}</LinkProvider>
      </Theme>
    </InternationalizationProvider>
  );
}
