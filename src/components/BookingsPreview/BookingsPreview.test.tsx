import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { describe, expect, it } from "vitest";
import { server } from "@/mocks/node";
import { BookingsPreview } from "./BookingsPreview";

describe("BookingsPreview", () => {
  it("shows a server error in Russian, not the English API message", async () => {
    server.use(
      http.get("*/api/bookings", () =>
        HttpResponse.json({ message: "Service unavailable" }, { status: 503 }),
      ),
    );
    render(<BookingsPreview />);

    expect(await screen.findByText("Ошибка сервера (503)")).toBeInTheDocument();
    expect(screen.queryByText("Service unavailable")).not.toBeInTheDocument();
  });
});
