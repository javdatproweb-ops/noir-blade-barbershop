import { BookingStatus, ExceptionStatus, ExceptionType } from "@prisma/client";
import { prisma } from "./db";
import {
  addDaysToDateKey,
  getDayOfWeekFromDateKey,
  minutesToTime,
  parseTimeToMinutes,
  shopLocalToUtc,
  toDateKeyShop,
} from "./format";

export const SLOT_STEP_MINUTES = 30;
export const MIN_LEAD_MINUTES = 15;

export type UnavailableReason =
  | "DAY_OFF"
  | "VACATION"
  | "SICK_LEAVE"
  | "NON_WORKING_DAY"
  | "FULLY_BOOKED"
  | null;

export interface SlotItem {
  time: string; // "10:00"
  startsAt: string; // ISO UTC
  endsAt: string; // ISO UTC
}

export interface SlotsResult {
  date: string;
  barberId: string;
  serviceId: string;
  durationMinutes: number;
  slots: SlotItem[];
  unavailableReason: UnavailableReason;
}

export interface PureSlotInput {
  date: string;
  durationMinutes: number;
  now?: Date;
  workingHours: {
    isWorking: boolean;
    startTime: string;
    endTime: string;
    breakStart?: string | null;
    breakEnd?: string | null;
  } | null;
  exceptions: Array<{
    type: ExceptionType;
    startTime?: string | null;
    endTime?: string | null;
    status: ExceptionStatus;
  }>;
  busyBookings: Array<{
    startsAt: Date;
    endsAt: Date;
  }>;
}

/**
 * Чистая функция расчёта свободных слотов без обращения к БД.
 * Легко покрывается unit-тестами.
 */
export function computeAvailableSlots(input: PureSlotInput): {
  slots: SlotItem[];
  unavailableReason: UnavailableReason;
} {
  const { date, durationMinutes, workingHours, exceptions, busyBookings } = input;
  const now = input.now ?? new Date();
  const approved = exceptions.filter((e) => e.status === ExceptionStatus.APPROVED);

  const fullDayOff = approved.find(
    (e) =>
      e.type === ExceptionType.DAY_OFF ||
      e.type === ExceptionType.VACATION ||
      e.type === ExceptionType.SICK_LEAVE
  );
  if (fullDayOff) {
    return {
      slots: [],
      unavailableReason: fullDayOff.type as UnavailableReason,
    };
  }

  const customHours = approved.find(
    (e) => e.type === ExceptionType.CUSTOM_HOURS && e.startTime && e.endTime
  );

  let shiftStart: number;
  let shiftEnd: number;
  let breakInterval: { start: number; end: number } | null = null;

  if (customHours && customHours.startTime && customHours.endTime) {
    shiftStart = parseTimeToMinutes(customHours.startTime);
    shiftEnd = parseTimeToMinutes(customHours.endTime);
  } else {
    if (!workingHours || !workingHours.isWorking) {
      return { slots: [], unavailableReason: "NON_WORKING_DAY" };
    }
    shiftStart = parseTimeToMinutes(workingHours.startTime);
    shiftEnd = parseTimeToMinutes(workingHours.endTime);
    if (workingHours.breakStart && workingHours.breakEnd) {
      breakInterval = {
        start: parseTimeToMinutes(workingHours.breakStart),
        end: parseTimeToMinutes(workingHours.breakEnd),
      };
    }
  }

  const blockedUtc: Array<{ start: number; end: number }> = busyBookings.map((b) => ({
    start: b.startsAt.getTime(),
    end: b.endsAt.getTime(),
  }));

  if (breakInterval) {
    blockedUtc.push({
      start: shopLocalToUtc(date, minutesToTime(breakInterval.start)).getTime(),
      end: shopLocalToUtc(date, minutesToTime(breakInterval.end)).getTime(),
    });
  }

  for (const ex of approved) {
    if (ex.type === ExceptionType.EXTRA_BREAK && ex.startTime && ex.endTime) {
      blockedUtc.push({
        start: shopLocalToUtc(date, ex.startTime).getTime(),
        end: shopLocalToUtc(date, ex.endTime).getTime(),
      });
    }
  }

  const minAllowedMs = now.getTime() + MIN_LEAD_MINUTES * 60 * 1000;
  const slots: SlotItem[] = [];

  for (let t = shiftStart; t + durationMinutes <= shiftEnd; t += SLOT_STEP_MINUTES) {
    const timeStr = minutesToTime(t);
    const startUtc = shopLocalToUtc(date, timeStr);
    const endUtc = new Date(startUtc.getTime() + durationMinutes * 60 * 1000);

    if (startUtc.getTime() < minAllowedMs) continue;

    const overlaps = blockedUtc.some(
      (b) => startUtc.getTime() < b.end && endUtc.getTime() > b.start
    );
    if (!overlaps) {
      slots.push({
        time: timeStr,
        startsAt: startUtc.toISOString(),
        endsAt: endUtc.toISOString(),
      });
    }
  }

  return {
    slots,
    unavailableReason: slots.length === 0 ? "FULLY_BOOKED" : null,
  };
}

export async function getAvailableSlots(
  barberId: string,
  serviceId: string,
  date: string
): Promise<SlotsResult> {
  const [service, barberService, workingHours, exceptions] = await Promise.all([
    prisma.service.findUnique({ where: { id: serviceId } }),
    prisma.barberService.findUnique({
      where: { barberId_serviceId: { barberId, serviceId } },
    }),
    prisma.workingHours.findUnique({
      where: {
        barberId_dayOfWeek: {
          barberId,
          dayOfWeek: getDayOfWeekFromDateKey(date),
        },
      },
    }),
    prisma.scheduleException.findMany({
      where: {
        barberId,
        date: new Date(`${date}T00:00:00.000Z`),
        status: ExceptionStatus.APPROVED,
      },
    }),
  ]);

  if (!service) {
    throw new Error("Услуга не найдена");
  }

  const durationMinutes =
    barberService?.customDurationMinutes ?? service.durationMinutes;

  const dayStartUtc = shopLocalToUtc(date, "00:00");
  const dayEndUtc = shopLocalToUtc(addDaysToDateKey(date, 1), "00:00");

  const busyBookings = await prisma.booking.findMany({
    where: {
      barberId,
      status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      startsAt: { lt: dayEndUtc },
      endsAt: { gt: dayStartUtc },
    },
    select: { startsAt: true, endsAt: true },
  });

  const computed = computeAvailableSlots({
    date,
    durationMinutes,
    workingHours,
    exceptions,
    busyBookings,
  });

  return {
    date,
    barberId,
    serviceId,
    durationMinutes,
    slots: computed.slots,
    unavailableReason: computed.unavailableReason,
  };
}

export async function getNearestSlotForBarber(
  barberId: string,
  serviceId: string,
  daysAhead = 7
): Promise<{ date: string; time: string; startsAt: string } | null> {
  const todayKey = toDateKeyShop(new Date());
  for (let i = 0; i < daysAhead; i++) {
    const dateKey = addDaysToDateKey(todayKey, i);
    const res = await getAvailableSlots(barberId, serviceId, dateKey);
    if (res.slots.length > 0) {
      return {
        date: dateKey,
        time: res.slots[0].time,
        startsAt: res.slots[0].startsAt,
      };
    }
  }
  return null;
}

export async function findNextAvailableDates(
  barberId: string,
  serviceId: string,
  fromDate: string,
  limit = 4
): Promise<Array<{ date: string; firstSlots: string[] }>> {
  const found: Array<{ date: string; firstSlots: string[] }> = [];
  for (let i = 1; i <= 14 && found.length < limit; i++) {
    const dateKey = addDaysToDateKey(fromDate, i);
    const res = await getAvailableSlots(barberId, serviceId, dateKey);
    if (res.slots.length > 0) {
      found.push({
        date: dateKey,
        firstSlots: res.slots.slice(0, 3).map((s) => s.time),
      });
    }
  }
  return found;
}

export async function findAlternativeBarbersForTime(
  serviceId: string,
  date: string,
  time: string,
  excludeBarberId?: string
): Promise<Array<{ barberId: string; name: string; slug: string; grade: string; price: number }>> {
  const barbers = await prisma.barber.findMany({
    where: {
      isActive: true,
      id: excludeBarberId ? { not: excludeBarberId } : undefined,
      services: { some: { serviceId } },
    },
    include: {
      services: { where: { serviceId } },
    },
    orderBy: { sortOrder: "asc" },
  });

  const baseService = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!baseService) return [];

  const result: Array<{ barberId: string; name: string; slug: string; grade: string; price: number }> = [];
  for (const barber of barbers) {
    const slotsRes = await getAvailableSlots(barber.id, serviceId, date);
    if (slotsRes.slots.some((s) => s.time === time)) {
      result.push({
        barberId: barber.id,
        name: barber.name,
        slug: barber.slug,
        grade: barber.grade,
        price: barber.services[0]?.customPrice ?? baseService.price,
      });
    }
  }
  return result;
}
