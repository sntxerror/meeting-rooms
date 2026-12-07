"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LOCALES } from "@/i18n/config";
import { getPreferredLocale } from "@/i18n/preference";
import { appMessages } from "../messages";

// A static export has no server to redirect from "/", so the browser does it.
export default function LocaleRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const { search, hash } = window.location;
    router.replace(`/${getPreferredLocale()}/${search}${hash}`);
  }, [router]);

  // For a browser without JavaScript.
  return (
    <noscript>
      {LOCALES.map((locale) => (
        <p key={locale}>
          <Link href={`/${locale}/`} lang={locale}>
            {appMessages[locale].languageName}
          </Link>
        </p>
      ))}
    </noscript>
  );
}
