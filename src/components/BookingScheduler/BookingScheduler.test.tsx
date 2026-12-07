import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw/http";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/mocks/db";
import { server } from "@/mocks/node";
import { mockScenarios } from "@/mocks/scenarios";
import { FREE_DAY, TODAY, TOMORROW, YESTERDAY, freezeClock } from "@/test/clock";
import { renderInRussian } from "@/test/render";
import { BookingScheduler } from "./BookingScheduler";

freezeClock();

function setup(initialDate?: string) {
  const user = userEvent.setup();
  renderInRussian(<BookingScheduler initialDate={initialDate} />);
  return user;
}

const booking = (name: RegExp) => screen.findByRole("button", { name });
const newButton = () => screen.getByRole("button", { name: "Новая бронь" });
const formDialog = () => screen.findByRole("dialog", { name: "Новая бронь" });

describe("BookingScheduler", () => {
  it("shows the surrounding days with titles and truncated descriptions", async () => {
    setup();

    const review = await booking(/Design review/);
    expect(review).toHaveTextContent("11:00–13:00");
    expect(review).toHaveTextContent(/Walk through the new booking timeline.*…/);
    expect(review).toHaveTextContent("2 ч");
    expect(await booking(/Retrospective/)).toBeInTheDocument();
    expect(await booking(/Client demo/)).toBeInTheDocument();
  });

  it("loads further days only on request", async () => {
    const user = setup();
    const lastDay = () => [...document.querySelectorAll("[data-date]")].at(-1);
    expect(lastDay()).toHaveAttribute("data-date", "2030-01-22");

    await user.click(screen.getByRole("button", { name: "Показать больше" }));

    expect(lastDay()).toHaveAttribute("data-date", "2030-01-29");

    await user.click(screen.getByRole("button", { name: "Сегодня" }));

    expect(lastDay()).toHaveAttribute("data-date", "2030-01-22");
  });

  it.each([
    ["offers dragging with a mouse", false, 1],
    ["offers no dragging on a touch device", true, 0],
  ])("%s", async (_name, isCoarse, previews) => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: isCoarse && query === "(pointer: coarse)",
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
    setup(TOMORROW);
    const demo = await booking(/Client demo/);

    fireEvent.pointerDown(demo, { pointerId: 1, button: 0, pointerType: "mouse" });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 400 });

    expect(document.querySelectorAll("[data-lane] [role=status]")).toHaveLength(previews);
    fireEvent.keyDown(window, { key: "Escape" });
    vi.unstubAllGlobals();
  });

  it("creates a booking in the first free slot", async () => {
    const user = setup(FREE_DAY);
    await user.click(newButton());
    const dialog = await formDialog();

    await user.type(within(dialog).getByRole("textbox", { name: /Название/ }), "Sync");
    await user.click(within(dialog).getByRole("button", { name: "Забронировать" }));

    expect(await booking(/Sync/)).toHaveTextContent("09:00–10:00");
    expect(db.listByDate(FREE_DAY)).toHaveLength(1);
  });

  it("picks times from 15-minute lists, moving the end with the start", async () => {
    const user = setup(FREE_DAY);
    await user.click(newButton());
    const dialog = await formDialog();

    await user.click(within(dialog).getByRole("combobox", { name: /Начало/ }));
    await user.click(await screen.findByRole("option", { name: "13:15" }));

    expect(within(dialog).getByRole("combobox", { name: /Окончание/ })).toHaveTextContent(
      "14:15",
    );

    await user.type(within(dialog).getByRole("textbox", { name: /Название/ }), "Sync");
    await user.click(within(dialog).getByRole("button", { name: "Забронировать" }));
    await waitFor(() =>
      expect(db.listByDate(FREE_DAY)).toMatchObject([{ start: "13:15", end: "14:15" }]),
    );
  });

  it("accepts a booking without a title", async () => {
    const user = setup(FREE_DAY);
    await user.click(newButton());
    const dialog = await formDialog();

    await user.click(within(dialog).getByRole("button", { name: "Забронировать" }));

    expect(await booking(/Без названия/)).toBeInTheDocument();
  });

  it("keeps the input after a surprise conflict and shows the new booking", async () => {
    mockScenarios.conflictOnNextWrite();
    const user = setup(FREE_DAY);
    await user.click(newButton());
    const dialog = await formDialog();
    const title = within(dialog).getByRole("textbox", { name: /Название/ });

    await user.type(title, "Sync");
    await user.click(within(dialog).getByRole("button", { name: "Забронировать" }));

    expect(await within(dialog).findByText("Это время уже занято")).toBeInTheDocument();
    expect(title).toHaveValue("Sync");
    expect(await booking(/Booked by another user/)).toBeInTheDocument();
  });

  it("asks for confirmation before deleting", async () => {
    const user = setup(TOMORROW);
    const demo = await booking(/Client demo/);
    demo.focus();
    await user.keyboard("{Delete}");
    const confirm = await screen.findByRole("alertdialog");

    await user.click(within(confirm).getByRole("button", { name: "Отмена" }));
    expect(db.findById("seed-demo")).toBeDefined();

    demo.focus();
    await user.keyboard("{Delete}");
    await user.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Удалить",
      }),
    );

    await waitFor(() => expect(db.findById("seed-demo")).toBeUndefined());
    await waitFor(() => expect(demo).not.toBeInTheDocument());
  });

  it("edits a booking opened from the keyboard", async () => {
    const user = setup(TOMORROW);
    (await booking(/Client demo/)).focus();
    await user.keyboard("{Enter}");
    const dialog = await screen.findByRole("dialog", {
      name: "Редактирование брони",
    });
    const title = within(dialog).getByRole("textbox", { name: /Название/ });

    await user.clear(title);
    await user.type(title, "Renamed");
    await user.click(within(dialog).getByRole("button", { name: "Сохранить" }));

    expect(await booking(/Renamed/)).toBeInTheDocument();
    expect(db.findById("seed-demo")?.title).toBe("Renamed");
  });

  it("does not edit or delete a finished booking", async () => {
    const user = setup(TODAY);
    (await booking(/Sprint planning/)).focus();

    await user.keyboard("{Enter}{Delete}");

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Редактирование брони" }),
    ).not.toBeInTheDocument();
  });

  it("cancels a meeting in progress, keeping it with an earlier end", async () => {
    const user = setup(TODAY);
    const review = await booking(/Design review/);
    review.focus();
    await user.keyboard("{Delete}");
    const confirm = await screen.findByRole("alertdialog");
    expect(confirm).toHaveTextContent("закончится в 12:00");

    await user.click(within(confirm).getByRole("button", { name: "Отменить встречу" }));

    await waitFor(() => expect(db.findById("seed-review")?.end).toBe("12:00"));
    expect(await booking(/Design review.*11:00–12:00/)).toBeInTheDocument();
  });

  it("deletes from the edit form after confirming", async () => {
    const user = setup(TODAY);
    (await booking(/Client demo/)).focus();
    await user.keyboard("{Enter}");
    const editDialog = () =>
      screen.findByRole("dialog", { name: "Редактирование брони" });
    const dialog = await editDialog();

    await user.click(within(dialog).getByRole("button", { name: "Удалить" }));
    const refused = await screen.findByRole("alertdialog");
    await user.click(within(refused).getByRole("button", { name: "Отмена" }));
    expect(await editDialog()).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Удалить" }));
    const confirm = await screen.findByRole("alertdialog");
    await user.click(within(confirm).getByRole("button", { name: "Удалить" }));

    await waitFor(() => expect(db.findById("seed-demo")).toBeUndefined());
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each([
    ["end", 88, { start: "14:00", end: "16:00" }],
    ["start", -88, { start: "13:30", end: "15:30" }],
  ])("resizes a booking by its %s edge", async (edge, distance, expected) => {
    setup(TODAY);
    const handle = (await booking(/Client demo/)).querySelector(`[data-edge="${edge}"]`)!;
    // jsdom has no layout, so only the distance travelled matters.
    const from = edge === "end" ? 2000 : 1500;
    fireEvent.pointerDown(handle, { button: 0, pointerType: "mouse", clientX: from });
    const origin = { pointerType: "mouse", clientX: from + distance };
    fireEvent.pointerMove(window, origin);
    fireEvent.pointerUp(window, origin);

    await waitFor(() => expect(db.findById("seed-demo")).toMatchObject(expected));
  });

  it("closes the form on a click outside, but not inside", async () => {
    const user = setup(FREE_DAY);
    await user.click(newButton());
    const dialog = await formDialog();

    await user.click(within(dialog).getByRole("textbox", { name: /Название/ }));
    expect(dialog).toBeInTheDocument();

    // A press on the backdrop targets the dialog element itself.
    await user.click(dialog);

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each([
    ["a past day", YESTERDAY],
    ["today", TODAY],
  ])("starts a booking for today while %s is on screen", async (_name, date) => {
    const user = setup(date);

    await user.click(newButton());

    const dialog = await formDialog();
    await user.click(within(dialog).getByRole("button", { name: "Забронировать" }));

    await waitFor(() =>
      expect(db.listByDate(TODAY).filter(({ title }) => !title)).toHaveLength(1),
    );
  });

  it("shows a load error in Russian, not the English API message", async () => {
    server.use(
      http.get("*/api/bookings", () =>
        HttpResponse.json({ message: "Service unavailable" }, { status: 503 }),
      ),
    );
    setup();

    expect((await screen.findAllByText(/Ошибка сервера \(503\)/))[0]).toBeVisible();
    expect(screen.queryByText(/Service unavailable/)).not.toBeInTheDocument();
  });
});

describe("BookingScheduler on a narrow screen", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("max-width"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  const details = (name: string) => screen.findByRole("dialog", { name });

  it("opens a booking over the timeline, and closes it with the cross", async () => {
    const user = setup(TODAY);

    await user.click(await booking(/Client demo/));
    const dialog = await details("Client demo");
    expect(dialog).toHaveTextContent("14:00–15:30");
    expect(
      screen.getByRole("region", { name: "Таймлайн броней" }).closest("[inert]"),
    ).not.toBeNull();

    await user.click(within(dialog).getByRole("button", { name: "Закрыть" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes on Escape and gives the focus back", async () => {
    const user = setup(TODAY);
    const demo = await booking(/Client demo/);
    await user.click(demo);
    await details("Client demo");

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(demo).toHaveFocus();
  });

  it("closes on a press outside, but not inside", async () => {
    const user = setup(TODAY);
    await user.click(await booking(/Client demo/));
    const dialog = await details("Client demo");

    await user.click(within(dialog).getByText(/14:00–15:30/));
    expect(dialog).toBeInTheDocument();

    await user.click(document.body);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays open under a confirmation that is dismissed", async () => {
    const user = setup(TODAY);
    await user.click(await booking(/Client demo/));
    const dialog = await details("Client demo");

    await user.click(within(dialog).getByRole("button", { name: "Удалить" }));
    const confirm = await screen.findByRole("alertdialog");
    await user.click(within(confirm).getByRole("button", { name: "Отмена" }));

    expect(dialog).toBeInTheDocument();
  });

  it("steps through meetings, also into the next day", async () => {
    const user = setup(TODAY);
    await user.click(await booking(/Design review/));
    await details("Design review");
    const step = (name: string) => user.click(screen.getByRole("button", { name }));

    await step("Предыдущая встреча");
    expect(await details("Sprint planning")).toBeInTheDocument();

    await step("Следующая встреча");
    await step("Следующая встреча");
    expect(await details("Wrap-up")).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog")).toHaveTextContent("16 января");
  });

  it("edits from there", async () => {
    const user = setup(TODAY);
    await user.click(await booking(/Client demo/));

    await user.click(
      within(await details("Client demo")).getByRole("button", {
        name: "Редактировать",
      }),
    );

    expect(await details("Редактирование брони")).toBeInTheDocument();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });

  it("deletes from there after confirming", async () => {
    const user = setup(TODAY);
    await user.click(await booking(/Client demo/));
    const dialog = await details("Client demo");

    await user.click(within(dialog).getByRole("button", { name: "Удалить" }));
    const confirm = await screen.findByRole("alertdialog");
    await user.click(within(confirm).getByRole("button", { name: "Удалить" }));

    await waitFor(() => expect(db.findById("seed-demo")).toBeUndefined());
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("offers no actions on a finished meeting", async () => {
    const user = setup(TODAY);

    await user.click(await booking(/Sprint planning/));

    const dialog = await details("Sprint planning");
    expect(
      within(dialog).queryByRole("button", { name: /Редактировать|Удалить|Отменить/ }),
    ).not.toBeInTheDocument();
  });
});
