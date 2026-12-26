import { NextRequest, NextResponse } from "next/server";
import { BookingSource } from "@prisma/client";
import { z } from "zod";
import { verifyTelegramInitData } from "@/lib/telegram-auth";
import { BookingError, createBooking } from "@/lib/booking-service";

const tgBookingSchema = z.object({
  barberId: z.string().min(1),
  serviceId: z.string().min(1),
  startsAt: z.string().datetime(),
  phone: z.string().min(7).max(30),
});

export async function POST(req: NextRequest) {
  const initData = req.headers.get("x-telegram-init-data") || "";
  const verified = verifyTelegramInitData(initData);
  if (!verified.valid || !verified.user) {
    return NextResponse.json({ error: "Невалидный Telegram initData" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = tgBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Проверьте данные записи" }, { status: 400 });
    }

    const result = await createBooking({
      barberId: parsed.data.barberId,
      serviceId: parsed.data.serviceId,
      startsAt: new Date(parsed.data.startsAt),
      clientName: verified.user.first_name,
      clientPhone: parsed.data.phone,
      source: BookingSource.TELEGRAM_MINI_APP,
      telegramChatId: String(verified.user.id),
      telegramUsername: verified.user.username,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("POST /api/tg/bookings error:", err);
    return NextResponse.json({ error: "Ошибка записи" }, { status: 500 });
  }
}
