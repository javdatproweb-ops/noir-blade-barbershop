import { describe, expect, it } from "vitest";
import { ExceptionStatus, ExceptionType } from "@prisma/client";
import { computeAvailableSlots } from "@/lib/slots";
import { shopLocalToUtc } from "@/lib/format";

describe("computeAvailableSlots", () => {
  const date = "2026-12-30";
  const morningNow = shopLocalToUtc(date, "08:00");

  it("возвращает слоты с учётом обеда и длительности услуги", () => {
    const result = computeAvailableSlots({
      date,
      durationMinutes: 60,
      now: morningNow,
      workingHours: {
        isWorking: true,
        startTime: "10:00",
        endTime: "16:00",
        breakStart: "13:00",
        breakEnd: "14:00",
      },
      exceptions: [],
      busyBookings: [],
    });

    expect(result.unavailableReason).toBeNull();
    const times = result.slots.map((s) => s.time);
    expect(times).toContain("10:00");
    expect(times).toContain("12:00");
    expect(times).not.toContain("12:30"); // залезает на обед 13:00-14:00
    expect(times).not.toContain("13:00");
    expect(times).toContain("14:00");
    expect(times).toContain("15:00");
    expect(times).not.toContain("15:30"); // выходит за конец смены 16:00
  });

  it("возвращает пустой список и причину DAY_OFF при выходном", () => {
    const result = computeAvailableSlots({
      date,
      durationMinutes: 60,
      now: morningNow,
      workingHours: {
        isWorking: true,
        startTime: "10:00",
        endTime: "21:00",
      },
      exceptions: [
        { type: ExceptionType.DAY_OFF, status: ExceptionStatus.APPROVED },
      ],
      busyBookings: [],
    });

    expect(result.slots).toHaveLength(0);
    expect(result.unavailableReason).toBe("DAY_OFF");
  });

  it("применяет CUSTOM_HOURS поверх регулярного нерабочего дня", () => {
    const result = computeAvailableSlots({
      date,
      durationMinutes: 60,
      now: morningNow,
      workingHours: {
        isWorking: false,
        startTime: "10:00",
        endTime: "21:00",
      },
      exceptions: [
        {
          type: ExceptionType.CUSTOM_HOURS,
          startTime: "12:00",
          endTime: "15:00",
          status: ExceptionStatus.APPROVED,
        },
      ],
      busyBookings: [],
    });

    expect(result.unavailableReason).toBeNull();
    expect(result.slots.map((s) => s.time)).toEqual([
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "14:00",
    ]);
  });

  it("исключает пересекающиеся записи и EXTRA_BREAK", () => {
    const result = computeAvailableSlots({
      date,
      durationMinutes: 60,
      now: morningNow,
      workingHours: {
        isWorking: true,
        startTime: "10:00",
        endTime: "15:00",
      },
      exceptions: [
        {
          type: ExceptionType.EXTRA_BREAK,
          startTime: "13:00",
          endTime: "14:00",
          status: ExceptionStatus.APPROVED,
        },
      ],
      busyBookings: [
        {
          startsAt: shopLocalToUtc(date, "10:30"),
          endsAt: shopLocalToUtc(date, "11:30"),
        },
      ],
    });

    const times = result.slots.map((s) => s.time);
    expect(times).not.toContain("10:00"); // 10:00-11:00 пересекает 10:30-11:30
    expect(times).not.toContain("10:30");
    expect(times).not.toContain("11:00");
    expect(times).toContain("11:30");
    expect(times).toContain("12:00");
    expect(times).not.toContain("13:00");
  });
});
