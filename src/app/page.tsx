import { Heading } from "@astryxdesign/core/Heading";
import { AppLogo } from "@/components/AppLogo";
import { BookingScheduler } from "@/components/BookingScheduler";
import { MockApiGate } from "@/providers/MockApiGate";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.main}>
      <Heading level={1}>
        <AppLogo />
      </Heading>
      <MockApiGate>
        <BookingScheduler />
      </MockApiGate>
    </main>
  );
}
