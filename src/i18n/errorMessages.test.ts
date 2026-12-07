import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/errors";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import type { BookingViolation } from "@/domain/booking/booking.types";
import { getErrorMessage, localizeViolations, violationMessages } from "./errorMessages";

const violation = (code: string): BookingViolation => ({
  code: code as BookingRuleCode,
  field: "start",
  message: "English text",
});

describe("error translation", () => {
  it.each(Object.values(BookingRuleCode))("translates %s", (code) => {
    expect(violationMessages[code]).toMatch(/[А-Яа-я]/);
    expect(localizeViolations([violation(code)])[0]?.message).toBe(
      violationMessages[code],
    );
  });

  it("prefers the violation code over the status", () => {
    const error = new ApiError("x", 422, [violation(BookingRuleCode.Locked)]);

    expect(getErrorMessage(error)).toBe("Прошедшие брони нельзя изменить");
  });

  it.each([
    [0, "Не удалось связаться с сервером"],
    [200, "Некорректный ответ сервера"],
    [404, "Бронь не найдена"],
    [409, "Это время пересекается с другой бронью"],
    [500, "Ошибка сервера (500)"],
  ])("falls back to status %i", (status, expected) => {
    expect(getErrorMessage(new ApiError("English text", status))).toBe(expected);
  });

  it("copes with a code it does not know", () => {
    const unknown = violation("NEW_RULE");

    expect(getErrorMessage(new ApiError("x", 422, [unknown]))).toBe(
      "Ошибка сервера (422)",
    );
    expect(localizeViolations([unknown])[0]?.message).toBe("English text");
  });
});
