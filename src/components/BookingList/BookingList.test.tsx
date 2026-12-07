import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BookingList } from "./BookingList";
import { BookingListStatus } from "./BookingList.enums";

describe("BookingList", () => {
  it("renders a placeholder title for an untitled booking", () => {
    render(
      <BookingList
        status={BookingListStatus.Ready}
        bookings={[{ id: "1", date: "2030-01-15", start: "17:30", end: "18:00" }]}
      />,
    );

    expect(screen.getByText("Без названия")).toBeInTheDocument();
  });
});
