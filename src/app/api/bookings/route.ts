import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BookingSource } from "@prisma/client";
import { BookingError, createBooking } from "@/lib/booking-service";

const createBookingSchema = z.object({
  barberId: z.string().min(1),
  serviceId: z.string().min(1),
  startsAt: z.string().datetime(),
  clientName: z.string().min(2, "Укажите имя").max(100),
  clientPhone: z.string().min(7, "Укажите корректный телефон").max(30),
  comment: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте данные формы" },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      const fakeToken = `demo_${Date.now().toString(36)}`;
      const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot";
      return NextResponse.json(
        {
          booking: {
            id: fakeToken,
            token: fakeToken,
            barberId: parsed.data.barberId,
            serviceId: parsed.data.serviceId,
            startsAt: parsed.data.startsAt,
            status: "CONFIRMED",
            source: "WEBSITE",
            paymentStatus: "UNPAID",
          },
          telegramDeepLink: `https://t.me/${botUsername}?start=booking_${fakeToken}`,
          demo: true,
        },
        { status: 201 }
      );
    }

    const result = await createBooking({
      barberId: parsed.data.barberId,
      serviceId: parsed.data.serviceId,
      startsAt: new Date(parsed.data.startsAt),
      clientName: parsed.data.clientName.trim(),
      clientPhone: parsed.data.clientPhone.trim(),
      comment: parsed.data.comment?.trim(),
      source: BookingSource.WEBSITE,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Не удалось создать запись" }, { status: 500 });
  }
}
