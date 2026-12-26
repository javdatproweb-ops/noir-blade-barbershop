import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { computeAnalytics } from "@/lib/analytics";

export async function GET(req: NextRequest) {
  try {
    await requireRole([UserRole.ADMIN]);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Ошибка доступа" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "month";
  const barberId = searchParams.get("barberId") || undefined;

  const to = new Date();
  const from = new Date(to);
  if (period === "day") from.setDate(to.getDate() - 1);
  else if (period === "week") from.setDate(to.getDate() - 7);
  else from.setDate(to.getDate() - 30);

  const analytics = await computeAnalytics({ from, to, barberId });
  return NextResponse.json({ analytics });
}
