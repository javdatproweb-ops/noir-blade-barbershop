import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { MOCK_REVIEWS } from "@/lib/mock-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const barberId = searchParams.get("barberId") ?? undefined;

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      reviews: barberId ? MOCK_REVIEWS.filter((r) => r.barberId === barberId) : MOCK_REVIEWS,
    });
  }

  try {
    const reviews = await prisma.review.findMany({
      where: {
        isPublished: true,
        barberId,
      },
      orderBy: { createdAt: "desc" },
      include: {
        barber: { select: { name: true, slug: true } },
        client: { select: { name: true } },
      },
      take: 30,
    });
    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        barberId: r.barberId,
        barberName: r.barber.name,
        clientName: r.client.name,
        rating: r.rating,
        comment: r.comment,
        adminReply: r.adminReply,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({
      reviews: barberId ? MOCK_REVIEWS.filter((r) => r.barberId === barberId) : MOCK_REVIEWS,
    });
  }
}
