import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { upcoming } from "@/test/fixtures";
import { renderInRussian } from "@/test/render";
import { BookingQuickActions } from "./BookingQuickActions";

function names(isLocked: boolean, onEnd?: () => void) {
  renderInRussian(
    <BookingQuickActions
      booking={upcoming}
      isLocked={isLocked}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onEnd={onEnd}
    />,
  );
  return screen
    .queryAllByRole("button")
    .map((button) => button.textContent || button.ariaLabel);
}

describe("BookingQuickActions", () => {
  it("offers edit and delete before the meeting starts", () => {
    expect(names(false)).toEqual(["Редактировать", "Удалить"]);
  });

  it("offers only cancelling while the meeting is in progress", () => {
    expect(names(true, vi.fn())).toEqual(["Отменить встречу"]);
  });

  it("has nothing to press after the meeting", () => {
    expect(names(true)).toEqual([]);
  });
});
