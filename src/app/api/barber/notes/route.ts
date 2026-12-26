import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

const noteSchema = z.object({
  clientId: z.string().min(1),
  note: z.string().max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole([UserRole.BARBER]);
    if (!session.barberId) {
      return NextResponse.json({ error: "Профиль барбера не привязан" }, { status: 400 });
    }
    const body = await req.json();
    const parsed = noteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Некорректная заметка" }, { status: 400 });
    }

    const saved = await prisma.clientNote.upsert({
      where: {
        clientId_barberId: {
          clientId: parsed.data.clientId,
          barberId: session.barberId,
        },
      },
      update: { note: parsed.data.note },
      create: {
        clientId: parsed.data.clientId,
        barberId: session.barberId,
        note: parsed.data.note,
      },
    });
    return NextResponse.json({ note: saved });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/barber/notes error:", err);
    return NextResponse.json({ error: "Ошибка сохранения заметки" }, { status: 500 });
  }
}
