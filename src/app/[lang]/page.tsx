import { Heading } from "@astryxdesign/core/Heading";
import { AppLogo } from "@/components/AppLogo";
import { BookingScheduler } from "@/components/BookingScheduler";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { MockApiGate } from "@/providers/MockApiGate";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Heading level={1}>
          <AppLogo />
        </Heading>
        <LanguageSwitch />
      </header>
      <MockApiGate>
        <BookingScheduler />
      </MockApiGate>
    </main>
  );
}
