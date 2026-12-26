import { NextRequest, NextResponse } from "next/server";
import { webhookCallback } from "grammy";
import { getTelegramBot } from "@/lib/telegram/bot";

export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
    if (headerSecret !== secret) {
      return NextResponse.json({ error: "Invalid secret token" }, { status: 403 });
    }
  }

  const bot = getTelegramBot();
  if (!bot) {
    return NextResponse.json(
      { error: "TELEGRAM_BOT_TOKEN is not configured" },
      { status: 503 }
    );
  }

  const handler = webhookCallback(bot, "std/http");
  return handler(req);
}
