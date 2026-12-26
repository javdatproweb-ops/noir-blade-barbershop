import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cancelBooking, rescheduleBooking, updateBookingStatus } from "@/lib/booking-service";

const patchSchema = z.object({
  status: z.nativeEnum(BookingStatus).optional(),
  startsAt: z.string().datetime().optional(),
  cancelReason: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole([UserRole.ADMIN, UserRole.BARBER]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
    }

    if (session.role === UserRole.BARBER) {
      const booking = await prisma.booking.findUnique({ where: { id } });
      if (!booking || booking.barberId !== session.barberId) {
        return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
      }
    }

    if (parsed.data.startsAt) {
      const updated = await rescheduleBooking(id, new Date(parsed.data.startsAt), session.role === UserRole.ADMIN);
      return NextResponse.json({ booking: updated });
    }
    if (parsed.data.status === BookingStatus.CANCELLED) {
      const updated = await cancelBooking(id, parsed.data.cancelReason);
      return NextResponse.json({ booking: updated });
    }
    if (parsed.data.status) {
      const updated = await updateBookingStatus(id, parsed.data.status);
      return NextResponse.json({ booking: updated });
    }

    return NextResponse.json({ error: "Нет изменений" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PATCH /api/admin/bookings/[id] error:", err);
    return NextResponse.json({ error: "Ошибка обновления записи" }, { status: 500 });
  }
}
