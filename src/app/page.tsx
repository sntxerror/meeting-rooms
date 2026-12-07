import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { BookingsPreview } from "@/components/BookingsPreview";
import { WORKDAY_END, WORKDAY_START } from "@/domain/booking/booking.constants";
import { MockApiGate } from "@/providers/MockApiGate";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.main}>
      <header>
        <Heading level={1}>Переговорная комната</Heading>
        <Text as="p" color="secondary">
          Рабочий день {WORKDAY_START}–{WORKDAY_END}. Прототип: просмотр броней из mock
          API.
        </Text>
      </header>
      <MockApiGate>
        <BookingsPreview />
      </MockApiGate>
    </main>
  );
}
