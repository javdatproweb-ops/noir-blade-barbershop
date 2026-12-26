import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { MOCK_BARBERS, MOCK_REVIEWS, MOCK_SERVICES } from "@/lib/mock-data";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  if (!process.env.DATABASE_URL) {
    const barber = MOCK_BARBERS.find((b) => b.slug === slug);
    if (!barber) {
      return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
    }
    return NextResponse.json({
      barber,
      services: MOCK_SERVICES,
      reviews: MOCK_REVIEWS.filter((r) => r.barberId === barber.id),
    });
  }

  try {
    const barber = await prisma.barber.findUnique({
      where: { slug },
      include: {
        gallery: { orderBy: { sortOrder: "asc" } },
        services: {
          include: { service: { include: { category: true } } },
        },
        reviews: {
          where: { isPublished: true },
          orderBy: { createdAt: "desc" },
          include: { client: { select: { name: true } } },
        },
      },
    });

    if (!barber || !barber.isActive) {
      return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
    }

    return NextResponse.json({
      barber,
      services: barber.services.map((bs) => ({
        ...bs.service,
        price: bs.customPrice ?? bs.service.price,
        durationMinutes: bs.customDurationMinutes ?? bs.service.durationMinutes,
      })),
      reviews: barber.reviews.map((r) => ({
        id: r.id,
        barberId: r.barberId,
        barberName: barber.name,
        clientName: r.client.name,
        rating: r.rating,
        comment: r.comment,
        adminReply: r.adminReply,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/barbers/[slug] error:", err);
    const barber = MOCK_BARBERS.find((b) => b.slug === slug);
    if (!barber) {
      return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
    }
    return NextResponse.json({
      barber,
      services: MOCK_SERVICES,
      reviews: MOCK_REVIEWS.filter((r) => r.barberId === barber.id),
    });
  }
}
