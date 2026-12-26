import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { MOCK_CATEGORIES, MOCK_SERVICES } from "@/lib/mock-data";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      categories: MOCK_CATEGORIES.map((c) => ({
        ...c,
        services: MOCK_SERVICES.filter((s) => s.categoryId === c.id),
      })),
      services: MOCK_SERVICES,
    });
  }

  try {
    const categories = await prisma.serviceCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    const services = categories.flatMap((c) => c.services);
    return NextResponse.json({ categories, services });
  } catch (err) {
    console.error("GET /api/services error:", err);
    return NextResponse.json({
      categories: MOCK_CATEGORIES.map((c) => ({
        ...c,
        services: MOCK_SERVICES.filter((s) => s.categoryId === c.id),
      })),
      services: MOCK_SERVICES,
    });
  }
}
