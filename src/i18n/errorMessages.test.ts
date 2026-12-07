import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/errors";
import { BookingRuleCode } from "@/domain/booking/booking.enums";
import type { BookingViolation } from "@/domain/booking/booking.types";
import { getViolationMessage } from "@/domain/booking/booking.messages";
import { LOCALES } from "./config";
import { getErrorMessage, localizeViolations } from "./errorMessages";

const violation = (code: string): BookingViolation => ({
  code: code as BookingRuleCode,
  field: "start",
  message: "English text",
});

describe("error translation", () => {
  it.each(Object.values(BookingRuleCode))("translates %s", (code) => {
    expect(getViolationMessage(code, "ru")).toMatch(/[А-Яа-я]/);
    for (const locale of LOCALES) {
      const message = localizeViolations([violation(code)], locale)[0]?.message;
      expect(message).toBe(getViolationMessage(code, locale));
      expect(message).not.toMatch(/[{}]/);
    }
  });

  it.each([
    ["en", "Maximum duration is 2 hours", "Server error (500)"],
    ["ru", "Максимальная длительность — 2 часа", "Ошибка сервера (500)"],
  ] as const)("fills in the values in %s", (locale, tooLong, serverError) => {
    expect(getViolationMessage(BookingRuleCode.TooLong, locale)).toBe(tooLong);
    expect(getErrorMessage(new ApiError("x", 500), locale)).toBe(serverError);
  });

  it("prefers the violation code over the status", () => {
    const error = new ApiError("x", 422, [violation(BookingRuleCode.Locked)]);

    expect(getErrorMessage(error, "ru")).toBe("Прошедшие брони нельзя изменить");
  });

  it.each([
    [0, "Не удалось связаться с сервером"],
    [200, "Некорректный ответ сервера"],
    [404, "Бронь не найдена"],
    [409, "Это время пересекается с другой бронью"],
    [500, "Ошибка сервера (500)"],
  ])("falls back to status %i", (status, expected) => {
    expect(getErrorMessage(new ApiError("English text", status), "ru")).toBe(expected);
  });

  it("copes with a code it does not know", () => {
    const unknown = violation("NEW_RULE");

    expect(getErrorMessage(new ApiError("x", 422, [unknown]), "ru")).toBe(
      "Ошибка сервера (422)",
    );
    expect(localizeViolations([unknown], "ru")[0]?.message).toBe("English text");
  });
});
