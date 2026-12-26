import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";

const loginSchema = z.object({
  login: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Введите логин и пароль" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { login: parsed.data.login.trim().toLowerCase() },
      include: { barber: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Неверный логин или пароль" }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Неверный логин или пароль" }, { status: 401 });
    }

    const token = await createSessionToken({
      userId: user.id,
      login: user.login,
      role: user.role,
      name: user.name,
      barberId: user.barber?.id ?? null,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        login: user.login,
        role: user.role,
        name: user.name,
        barberId: user.barber?.id ?? null,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Ошибка авторизации" }, { status: 500 });
  }
}
