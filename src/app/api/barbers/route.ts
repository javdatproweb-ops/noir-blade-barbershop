import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { MOCK_BARBERS } from "@/lib/mock-data";
import { getNearestSlotForBarber } from "@/lib/slots";
import { formatDateRu, toDateKeyShop } from "@/lib/format";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ barbers: MOCK_BARBERS });
  }

  try {
    const [barbers, defaultService] = await Promise.all([
      prisma.barber.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          gallery: { orderBy: { sortOrder: "asc" } },
          services: { include: { service: true } },
        },
      }),
      prisma.service.findFirst({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);

    const todayKey = toDateKeyShop(new Date());
    const enriched = await Promise.all(
      barbers.map(async (b) => {
        let nearestSlot = "По запросу";
        if (defaultService) {
          const slot = await getNearestSlotForBarber(b.id, defaultService.id, 7);
          if (slot) {
            const label = slot.date === todayKey ? "Сегодня" : formatDateRu(slot.date);
            nearestSlot = `${label}, ${slot.time}`;
          }
        }
        return {
          ...b,
          nearestSlot,
        };
      })
    );

    return NextResponse.json({ barbers: enriched });
  } catch (err) {
    console.error("GET /api/barbers error:", err);
    return NextResponse.json({ barbers: MOCK_BARBERS });
  }
}
