import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { rangeAround } from "@/lib/timeline/range";
import { HOUR_WIDTH, windowAround } from "@/lib/timeline/scale";
import { NOW, TODAY, TOMORROW, freezeClock } from "@/test/clock";
import { seedBookings } from "@/test/fixtures";
import { renderInRussian } from "@/test/render";
import { BookingTimeline } from "./BookingTimeline";

freezeClock();

const days = Object.fromEntries(
  windowAround(TODAY).map((date) => [
    date,
    {
      bookings: seedBookings.filter((booking) => booking.date === date),
      error: null,
      isLoading: false,
    },
  ]),
);

function setup() {
  const onMove = vi.fn();
  const onShowDate = vi.fn();
  renderInRussian(
    <BookingTimeline
      roomName="Переговорная #001"
      range={rangeAround(TODAY)}
      days={days}
      now={NOW}
      scrollRequest={{ date: TODAY, key: 0 }}
      onVisibleDateChange={vi.fn()}
      onShowDate={onShowDate}
      onRetry={vi.fn()}
      onCreate={vi.fn()}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onMove={onMove}
    />,
  );
  return { onMove, onShowDate };
}

/** Drags a booking sideways by `hours`. jsdom has no layout: only deltas matter. */
function drag(name: RegExp, hours: number) {
  const pointer = { pointerId: 1, button: 0, clientY: 0 };
  const block = screen.getByRole("button", { name });
  // The grab point is the block's own start, as if pressed at its left edge.
  const start = parseFloat(block.style.left) + 3 * (160 + 9 * HOUR_WIDTH + 128);
  fireEvent.pointerDown(block, { ...pointer, clientX: start });
  fireEvent.pointerMove(window, { ...pointer, clientX: start + hours * HOUR_WIDTH });
}

const drop = () => fireEvent.pointerUp(window, { pointerId: 1 });

describe("BookingTimeline", () => {
  it("ends a week back and a week ahead, with buttons for more", () => {
    const { onShowDate } = setup();

    expect(document.querySelectorAll("[data-date]")).toHaveLength(7 + 1 + 7);

    fireEvent.click(screen.getByRole("button", { name: "Прошлые дни" }));
    fireEvent.click(screen.getByRole("button", { name: "Показать больше" }));

    expect(onShowDate.mock.calls).toEqual([["2030-01-07"], ["2030-01-23"]]);
  });

  it("shows the current time on today only", () => {
    setup();

    expect(screen.getAllByLabelText("Сейчас 12:00")).toHaveLength(1);
  });

  it("moves a booking to the nearest quarter hour", () => {
    const { onMove } = setup();

    drag(/Client demo/, -1.9);
    drop();

    expect(onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "seed-demo" }),
      expect.objectContaining({ date: TOMORROW, start: "12:00", end: "13:30" }),
    );
  });

  it("previews why a drop would be refused", () => {
    setup();

    drag(/Client demo/, -4);

    expect(screen.getByText("Это время пересекается с другой бронью")).toBeVisible();
  });

  it("cancels on Escape", () => {
    const { onMove } = setup();

    drag(/Client demo/, -2);
    fireEvent.keyDown(window, { key: "Escape" });
    drop();

    expect(onMove).not.toHaveBeenCalled();
  });

  it("does not drag a booking that has started", () => {
    const { onMove } = setup();

    drag(/Design review/, 2);
    drop();

    expect(onMove).not.toHaveBeenCalled();
  });
});
