import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderInRussian } from "@/test/render";
import { TimelineLegend } from "./TimelineLegend";

const list = () => screen.queryByRole("list", { name: "Обозначения" });
const toggle = (name: string) => screen.getByRole("button", { name });

describe("TimelineLegend", () => {
  it("starts collapsed, and can be shown and hidden", async () => {
    const user = userEvent.setup();
    renderInRussian(<TimelineLegend />);
    expect(list()).not.toBeInTheDocument();

    await user.click(toggle("Показать легенду"));
    expect(list()).toBeInTheDocument();

    await user.click(toggle("Скрыть легенду"));
    expect(list()).not.toBeInTheDocument();
  });
});
