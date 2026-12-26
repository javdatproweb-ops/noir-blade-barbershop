import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeAvailableSlots, getAvailableSlots } from "@/lib/slots";
import { ExceptionStatus } from "@prisma/client";

const querySchema = z.object({
  barberId: z.string().min(1),
  serviceId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse({
    barberId: searchParams.get("barberId") ?? "",
    serviceId: searchParams.get("serviceId") ?? "",
    date: searchParams.get("date") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Параметры barberId, serviceId и date (YYYY-MM-DD) обязательны" },
      { status: 400 }
    );
  }

  if (!process.env.DATABASE_URL) {
    const mock = computeAvailableSlots({
      date: parsed.data.date,
      durationMinutes: 60,
      workingHours: {
        isWorking: true,
        startTime: "10:00",
        endTime: "21:00",
        breakStart: "14:00",
        breakEnd: "15:00",
      },
      exceptions: [] as Array<{
        type: "DAY_OFF";
        status: ExceptionStatus;
      }>,
      busyBookings: [],
    });
    return NextResponse.json({
      date: parsed.data.date,
      barberId: parsed.data.barberId,
      serviceId: parsed.data.serviceId,
      durationMinutes: 60,
      ...mock,
    });
  }

  try {
    const result = await getAvailableSlots(
      parsed.data.barberId,
      parsed.data.serviceId,
      parsed.data.date
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/slots error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Ошибка расчёта слотов" },
      { status: 500 }
    );
  }
}
