import { BookingSource, BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getAvailableSlots } from "./slots";
import { toDateKeyShop, formatTimeShop } from "./format";

export class BookingError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "BOOKING_ERROR") {
    super(message);
    this.name = "BookingError";
    this.status = status;
    this.code = code;
  }
}

export interface CreateBookingInput {
  barberId: string;
  serviceId: string;
  startsAt: Date;
  clientName: string;
  clientPhone: string;
  source?: BookingSource;
  comment?: string;
  telegramChatId?: string;
  telegramUsername?: string;
  status?: BookingStatus;
}

function isPgExclusionViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; meta?: { code?: string }; message?: string };
  if (e.code === "23P01" || e.meta?.code === "23P01") return true;
  if (typeof e.message === "string" && e.message.includes("booking_no_overlap")) return true;
  if (typeof e.message === "string" && e.message.includes("exclusion constraint")) return true;
  return false;
}

export async function createBooking(input: CreateBookingInput) {
  const [barber, service, barberService] = await Promise.all([
    prisma.barber.findUnique({ where: { id: input.barberId } }),
    prisma.service.findUnique({ where: { id: input.serviceId } }),
    prisma.barberService.findUnique({
      where: {
        barberId_serviceId: {
          barberId: input.barberId,
          serviceId: input.serviceId,
        },
      },
    }),
  ]);

  if (!barber || !barber.isActive) {
    throw new BookingError("Барбер не найден или недоступен", 404, "BARBER_NOT_FOUND");
  }
  if (!service || !service.isActive) {
    throw new BookingError("Услуга не найдена", 404, "SERVICE_NOT_FOUND");
  }

  const durationMinutes =
    barberService?.customDurationMinutes ?? service.durationMinutes;
  const price = barberService?.customPrice ?? service.price;
  const startsAt = input.startsAt;
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);

  if (Number.isNaN(startsAt.getTime())) {
    throw new BookingError("Некорректная дата и время", 400, "INVALID_DATE");
  }

  // Для клиентских источников проверяем доступность по графику и исключениям
  const isAdmin = input.source === BookingSource.ADMIN;
  if (!isAdmin) {
    const dateKey = toDateKeyShop(startsAt);
    const timeKey = formatTimeShop(startsAt);
    const availability = await getAvailableSlots(input.barberId, input.serviceId, dateKey);
    const isSlotFree = availability.slots.some(
      (s) => s.time === timeKey || Math.abs(new Date(s.startsAt).getTime() - startsAt.getTime()) < 60_000
    );
    if (!isSlotFree) {
      throw new BookingError(
        availability.unavailableReason === "DAY_OFF" ||
          availability.unavailableReason === "VACATION" ||
          availability.unavailableReason === "SICK_LEAVE"
          ? "У мастера в этот день выходной. Выберите другую дату или другого мастера."
          : "Выбранное время только что заняли. Пожалуйста, выберите другой слот.",
        409,
        availability.unavailableReason || "SLOT_TAKEN"
      );
    }
  }

  try {
    const booking = await prisma.$transaction(
      async (tx) => {
        // Поиск или создание клиента
        let client = input.telegramChatId
          ? await tx.client.findUnique({ where: { telegramChatId: input.telegramChatId } })
          : null;

        if (!client) {
          client = await tx.client.findFirst({
            where: { phone: input.clientPhone },
            orderBy: { createdAt: "desc" },
          });
        }

        if (client) {
          client = await tx.client.update({
            where: { id: client.id },
            data: {
              name: input.clientName || client.name,
              phone: input.clientPhone || client.phone,
              telegramChatId: input.telegramChatId ?? client.telegramChatId,
              telegramUsername: input.telegramUsername ?? client.telegramUsername,
            },
          });
        } else {
          client = await tx.client.create({
            data: {
              name: input.clientName,
              phone: input.clientPhone,
              telegramChatId: input.telegramChatId,
              telegramUsername: input.telegramUsername,
            },
          });
        }

        return tx.booking.create({
          data: {
            clientId: client.id,
            barberId: input.barberId,
            serviceId: input.serviceId,
            startsAt,
            endsAt,
            price,
            durationMinutes,
            status: input.status ?? BookingStatus.CONFIRMED,
            source: input.source ?? BookingSource.WEBSITE,
            comment: input.comment,
          },
          include: {
            barber: true,
            service: true,
            client: true,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted }
    );

    const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || process.env.TELEGRAM_BOT_USERNAME || "noir_blade_bot";
    return {
      booking,
      telegramDeepLink: `https://t.me/${botUsername}?start=booking_${booking.token}`,
    };
  } catch (err) {
    if (isPgExclusionViolation(err)) {
      throw new BookingError(
        "Выбранное время только что заняли. Пожалуйста, выберите другой слот.",
        409,
        "SLOT_TAKEN"
      );
    }
    throw err;
  }
}

export async function rescheduleBooking(bookingId: string, newStartsAt: Date, skipScheduleCheck = false) {
  const existing = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { barber: true, service: true, client: true },
  });
  if (!existing) {
    throw new BookingError("Запись не найдена", 404, "NOT_FOUND");
  }
  if (existing.status === BookingStatus.CANCELLED || existing.status === BookingStatus.COMPLETED) {
    throw new BookingError("Эту запись уже нельзя перенести", 400, "INVALID_STATUS");
  }

  const newEndsAt = new Date(newStartsAt.getTime() + existing.durationMinutes * 60 * 1000);

  if (!skipScheduleCheck) {
    const dateKey = toDateKeyShop(newStartsAt);
    const availability = await getAvailableSlots(existing.barberId, existing.serviceId, dateKey);
    const slotMatch = availability.slots.some(
      (s) => Math.abs(new Date(s.startsAt).getTime() - newStartsAt.getTime()) < 60_000
    );
    if (!slotMatch) {
      throw new BookingError("Новое время недоступно. Выберите другой слот.", 409, "SLOT_TAKEN");
    }
  }

  try {
    return await prisma.booking.update({
      where: { id: bookingId },
      data: { startsAt: newStartsAt, endsAt: newEndsAt, status: BookingStatus.CONFIRMED },
      include: { barber: true, service: true, client: true },
    });
  } catch (err) {
    if (isPgExclusionViolation(err)) {
      throw new BookingError("Выбранное время уже занято.", 409, "SLOT_TAKEN");
    }
    throw err;
  }
}

export async function cancelBooking(bookingId: string, reason?: string) {
  const existing = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!existing) {
    throw new BookingError("Запись не найдена", 404, "NOT_FOUND");
  }
  return prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: BookingStatus.CANCELLED,
      cancelReason: reason,
    },
    include: { barber: true, service: true, client: true },
  });
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  return prisma.booking.update({
    where: { id: bookingId },
    data: { status },
    include: { barber: true, service: true, client: true },
  });
}
