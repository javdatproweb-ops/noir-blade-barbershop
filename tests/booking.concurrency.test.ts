import { describe, expect, it } from "vitest";
import { BookingSource } from "@prisma/client";
import { prisma } from "@/lib/db";
import { BookingError, createBooking } from "@/lib/booking-service";
import { shopLocalToUtc, toDateKeyShop, addDaysToDateKey } from "@/lib/format";

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabase)("Concurrent booking protection (btree_gist)", () => {
  it("разрешает только одну запись при одновременных запросах на один слот", async () => {
    const barber = await prisma.barber.findFirst({ where: { isActive: true } });
    const service = await prisma.service.findFirst({ where: { isActive: true } });
    if (!barber || !service) {
      throw new Error("Сначала выполните seed базы данных");
    }

    const futureDate = addDaysToDateKey(toDateKeyShop(new Date()), 20);
    const startsAt = shopLocalToUtc(futureDate, "18:00");

    const results = await Promise.allSettled([
      createBooking({
        barberId: barber.id,
        serviceId: service.id,
        startsAt,
        clientName: "Тест Конкурент 1",
        clientPhone: "+998901111111",
        source: BookingSource.WEBSITE,
      }),
      createBooking({
        barberId: barber.id,
        serviceId: service.id,
        startsAt,
        clientName: "Тест Конкурент 2",
        clientPhone: "+998902222222",
        source: BookingSource.TELEGRAM_MINI_APP,
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    if (rejected[0].status === "rejected") {
      expect(rejected[0].reason).toBeInstanceOf(BookingError);
      expect((rejected[0].reason as BookingError).status).toBe(409);
    }

    // Cleanup test booking
    if (fulfilled[0].status === "fulfilled") {
      await prisma.booking.delete({ where: { id: fulfilled[0].value.booking.id } });
    }
  });
});
