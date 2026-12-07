import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BEFORE_WORK_WIDTH, HOUR_WIDTH } from "@/lib/timeline/scale";
import { NOW, TOMORROW, freezeClock } from "@/test/clock";
import { upcoming } from "@/test/fixtures";
import { renderInRussian } from "@/test/render";
import { TimelineDay } from "./TimelineDay";

freezeClock();

function setup() {
  const onCreate = vi.fn();
  renderInRussian(
    <TimelineDay
      date={TOMORROW}
      day={{
        bookings: [{ ...upcoming, date: TOMORROW }],
        error: null,
        isLoading: false,
      }}
      now={NOW}
      onRetry={vi.fn()}
      onCreate={onCreate}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
    />,
  );
  const lane = document.querySelector("[data-lane]")!;
  return { onCreate, lane };
}

/** jsdom has no layout, so the lane starts at x = 0. */
const at = (hour: number) => ({ clientX: BEFORE_WORK_WIDTH + (hour - 9) * HOUR_WIDTH });

describe("TimelineDay", () => {
  it("offers a new booking where free time is clicked", () => {
    const { onCreate, lane } = setup();

    fireEvent.pointerDown(lane, at(10.3));
    fireEvent.click(lane, at(10.3));

    expect(onCreate).toHaveBeenCalledWith(TOMORROW, { start: "10:15", end: "11:15" });
  });

  it("ignores the click that ends a press started on a booking", () => {
    const { onCreate, lane } = setup();

    fireEvent.pointerDown(screen.getByRole("button", { name: /Client demo/ }));
    fireEvent.click(lane, at(10));

    expect(onCreate).not.toHaveBeenCalled();
  });

  it("offers nothing outside the working hours", () => {
    const { onCreate, lane } = setup();

    fireEvent.pointerDown(lane, at(8));
    fireEvent.click(lane, at(8));

    expect(onCreate).not.toHaveBeenCalled();
  });
});
