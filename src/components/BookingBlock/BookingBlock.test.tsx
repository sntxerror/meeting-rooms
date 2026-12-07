import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { upcoming } from "@/test/fixtures";
import { renderInRussian } from "@/test/render";
import { BookingBlock } from "./BookingBlock";
import { BookingBlockStatus } from "./BookingBlock.enums";

function press(pointerType: string, edge?: string) {
  const onDragStart = vi.fn();
  renderInRussian(
    <BookingBlock
      booking={upcoming}
      status={BookingBlockStatus.Upcoming}
      left={0}
      width={200}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onDragStart={onDragStart}
    />,
  );
  const block = screen.getByRole("button", { name: /Client demo/ });
  fireEvent.pointerDown(edge ? block.querySelector(`[data-edge="${edge}"]`)! : block, {
    button: 0,
    pointerType,
  });
  return onDragStart;
}

describe("BookingBlock", () => {
  it("starts a drag with a mouse", () => {
    expect(press("mouse")).toHaveBeenCalledOnce();
  });

  it("never starts a drag with a finger", () => {
    expect(press("touch")).not.toHaveBeenCalled();
  });

  it.each(["start", "end"])("reports a drag of the %s edge", (edge) => {
    expect(press("mouse", edge)).toHaveBeenCalledWith(upcoming, expect.anything(), edge);
  });

  it("offers no edges on a booking that has started", () => {
    renderInRussian(
      <BookingBlock
        booking={upcoming}
        status={BookingBlockStatus.Ongoing}
        left={0}
        width={200}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onDragStart={vi.fn()}
      />,
    );

    expect(document.querySelector("[data-edge]")).toBeNull();
  });
});
