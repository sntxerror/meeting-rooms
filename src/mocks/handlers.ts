import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";
import type { ApiErrorBody } from "@/api/api.types";
import { apiMessages } from "@/api/messages";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import {
  getEarlyEnd,
  isBookingLocked,
  isBookingOngoing,
  lockedViolation,
  notOngoingViolation,
  validateBooking,
} from "@/domain/booking/booking.rules";
import type {
  Booking,
  BookingDraft,
  BookingViolation,
} from "@/domain/booking/booking.types";
import { isValidDate } from "@/domain/booking/time";
import { db } from "./db";
import { mockScenarios } from "./scenarios";

const LATENCY_MS = process.env.NODE_ENV === "test" ? 0 : 400;

/** Leading wildcard: matches under any origin and base path. */
const COLLECTION = "*/api/bookings";
const ITEM = "*/api/bookings/:id";

const errorResponse = (
  status: number,
  message: string,
  violations?: BookingViolation[],
) => HttpResponse.json<ApiErrorBody>({ message, violations }, { status });

const notFound = () => errorResponse(404, apiMessages.en.bookingNotFound);
const invalidBody = () => errorResponse(400, apiMessages.en.invalidBody);
const locked = () => errorResponse(422, lockedViolation.message, [lockedViolation]);

async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

function toDraft(body: Record<string, unknown>): BookingDraft {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    date: text(body.date),
    start: text(body.start),
    end: text(body.end),
    title: text(body.title).trim() || undefined,
    description: text(body.description).trim() || undefined,
  };
}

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

function rejectWrite(draft: BookingDraft, current?: Booking) {
  const rejection = rejectInvalid(draft, current?.id);
  if (rejection) return rejection;

  mockScenarios.runConcurrentBooking(draft, current);
  return rejectInvalid(draft, current?.id);
}

export const handlers = [
  http.get(COLLECTION, async ({ request }) => {
    await delay(LATENCY_MS);
    const date = new URL(request.url).searchParams.get("date");
    if (!date || !isValidDate(date)) {
      return errorResponse(400, apiMessages.en.dateRequired);
    }
    return HttpResponse.json(db.listByDate(date));
  }),

  http.post(COLLECTION, async ({ request }) => {
    await delay(LATENCY_MS);
    const body = await readJsonObject(request);
    if (!body) return invalidBody();

    const draft = toDraft(body);
    return rejectWrite(draft) ?? HttpResponse.json(db.create(draft), { status: 201 });
  }),

  http.patch<{ id: string }>(ITEM, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const current = db.findById(params.id);
    if (!current) return notFound();
    // Checked on the stored booking: moving it to the future must not unlock it.
    if (isBookingLocked(current, new Date())) return locked();
    const body = await readJsonObject(request);
    if (!body) return invalidBody();

    const draft = toDraft({ ...current, ...body });
    return rejectWrite(draft, current) ?? HttpResponse.json(db.update(current.id, draft));
  }),

  // The server's clock decides the new end time, not the client's.
  http.post<{ id: string }>(`${ITEM}/end`, async ({ params }) => {
    await delay(LATENCY_MS);
    const current = db.findById(params.id);
    if (!current) return notFound();
    const now = new Date();
    if (!isBookingOngoing(current, now)) {
      return errorResponse(422, notOngoingViolation.message, [notOngoingViolation]);
    }
    const { id, ...draft } = current;
    return HttpResponse.json(db.update(id, { ...draft, end: getEarlyEnd(draft, now) }));
  }),

  http.delete<{ id: string }>(ITEM, async ({ params }) => {
    await delay(LATENCY_MS);
    const current = db.findById(params.id);
    if (!current) return notFound();
    if (isBookingLocked(current, new Date())) return locked();
    db.remove(params.id);
    return new HttpResponse(null, { status: 204 });
  }),
];
