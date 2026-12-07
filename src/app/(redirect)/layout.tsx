import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { appMessages } from "../messages";
import "../globals.css";

const { title, description } = appMessages[DEFAULT_LOCALE];

export const metadata: Metadata = { title, description };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body>{children}</body>
    </html>
  );
}
