import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/providers/AppProviders";
import { LanguageSwitch } from "./LanguageSwitch";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/ru/",
}));

describe("LanguageSwitch", () => {
  beforeEach(() => {
    replace.mockClear();
    localStorage.clear();
    window.history.replaceState(null, "", "/ru/?mock=conflict");
  });

  it("opens the same page in the other language and remembers it", async () => {
    render(
      <AppProviders locale="ru">
        <LanguageSwitch />
      </AppProviders>,
    );
    expect(screen.getByRole("radio", { name: "RU" })).toBeChecked();

    await userEvent.click(screen.getByRole("radio", { name: "EN" }));

    expect(replace).toHaveBeenCalledWith("/en/?mock=conflict", { scroll: false });
    expect(localStorage.getItem("mrooms.locale")).toBe("en");
  });
});
