import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";
import type { ApiErrorBody } from "@/api/api.types";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import { validateBooking } from "@/domain/booking/booking.rules";
import type { BookingDraft, BookingViolation } from "@/domain/booking/booking.types";
import { db } from "./db";

/** Artificial latency keeps loading states visible; tests skip it. */
const LATENCY_MS = process.env.NODE_ENV === "test" ? 0 : 400;

/** Leading wildcard: matches under any origin and base path. */
const COLLECTION = "*/api/bookings";
const ITEM = "*/api/bookings/:id";

const errorResponse = (
  status: number,
  message: string,
  violations?: BookingViolation[],
) => HttpResponse.json<ApiErrorBody>({ message, violations }, { status });

const notFound = () => errorResponse(404, "Бронь не найдена");

async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

/** Coerces untrusted input; missing values are reported by the format rules. */
function toDraft(body: Record<string, unknown>): BookingDraft {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    date: text(body.date),
    start: text(body.start),
    end: text(body.end),
    title: text(body.title).trim() || undefined,
  };
}

/** Returns an error response if the draft breaks a business rule. */
function rejectInvalid(draft: BookingDraft, editingId?: string) {
  const violations = validateBooking(draft, {
    now: new Date(),
    existing: db.listByDate(draft.date),
    editingId,
  });

  const [first] = violations;
  if (!first) return null;

  // A pure overlap is a conflict (409); anything else is invalid input (422).
  const isConflict = violations.every(({ code }) => code === BookingRuleCode.Overlap);
  return errorResponse(isConflict ? 409 : 422, first.message, violations);
}

export const handlers = [
  http.get(COLLECTION, async ({ request }) => {
    await delay(LATENCY_MS);
    const date = new URL(request.url).searchParams.get("date");
    if (!date) return errorResponse(400, "Не указана дата");
    return HttpResponse.json(db.listByDate(date));
  }),

  http.post(COLLECTION, async ({ request }) => {
    await delay(LATENCY_MS);
    const body = await readJsonObject(request);
    if (!body) return errorResponse(400, "Некорректное тело запроса");

    const draft = toDraft(body);
    return rejectInvalid(draft) ?? HttpResponse.json(db.create(draft), { status: 201 });
  }),

  http.patch<{ id: string }>(ITEM, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const current = db.findById(params.id);
    if (!current) return notFound();
    const body = await readJsonObject(request);
    if (!body) return errorResponse(400, "Некорректное тело запроса");

    const draft = toDraft({ ...current, ...body });
    return (
      rejectInvalid(draft, current.id) ?? HttpResponse.json(db.update(current.id, draft))
    );
  }),

  http.delete<{ id: string }>(ITEM, async ({ params }) => {
    await delay(LATENCY_MS);
    if (!db.findById(params.id)) return notFound();
    db.remove(params.id);
    return new HttpResponse(null, { status: 204 });
  }),
];
