import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, NotificationType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getTelegramBot } from "@/lib/telegram/bot";
import { sendIdempotentNotification } from "@/lib/telegram/notifications";
import { ratingKeyboard, reminder24hKeyboard } from "@/lib/telegram/keyboards";
import { formatDateTimeShop } from "@/lib/format";

export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}

async function handleCron(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, skipped: "DATABASE_URL not set" });
  }

  const bot = getTelegramBot();
  if (!bot) {
    return NextResponse.json({ ok: true, skipped: "TELEGRAM_BOT_TOKEN not set" });
  }

  const now = new Date();
  const in23h = new Date(now.getTime() + 23 * 60 * 60 * 1000);
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  const in45m = new Date(now.getTime() + 45 * 60 * 1000);
  const in75m = new Date(now.getTime() + 75 * 60 * 1000);
  const endedBefore = new Date(now.getTime() - 30 * 60 * 1000);

  let sent24h = 0;
  let sent1h = 0;
  let sentReviews = 0;

  const sendFn = async (
    chatId: string,
    text: string,
    replyMarkup?: ReturnType<typeof reminder24hKeyboard>
  ) => {
    await bot.api.sendMessage(chatId, text, { reply_markup: replyMarkup });
  };

  // 1. Напоминание за 24 часа
  const bookings24h = await prisma.booking.findMany({
    where: {
      status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      startsAt: { gte: in23h, lte: in25h },
    },
    include: { client: true, barber: true, service: true },
  });

  for (const b of bookings24h) {
    const ok = await sendIdempotentNotification({
      bookingId: b.id,
      type: NotificationType.REMINDER_24H,
      chatId: b.client.telegramChatId,
      text: `🔔 Напоминаем о визите завтра!\n✂️ ${b.service.name}\n👤 ${b.barber.name}\n📅 ${formatDateTimeShop(b.startsAt)}`,
      replyMarkup: reminder24hKeyboard(b.id),
      sendMessage: sendFn,
    });
    if (ok) sent24h++;
  }

  // 2. Напоминание за 1 час
  const bookings1h = await prisma.booking.findMany({
    where: {
      status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      startsAt: { gte: in45m, lte: in75m },
    },
    include: { client: true, barber: true, service: true },
  });

  for (const b of bookings1h) {
    const ok = await sendIdempotentNotification({
      bookingId: b.id,
      type: NotificationType.REMINDER_1H,
      chatId: b.client.telegramChatId,
      text: `⏳ Ждём вас через 1 час!\n✂️ ${b.service.name}\n👤 ${b.barber.name}\n📍 ул. Амира Темура, 108`,
      sendMessage: sendFn,
    });
    if (ok) sent1h++;
  }

  // 3. Запрос отзыва после визита
  const completedBookings = await prisma.booking.findMany({
    where: {
      OR: [
        { status: BookingStatus.COMPLETED },
        {
          status: BookingStatus.CONFIRMED,
          endsAt: { lte: endedBefore },
        },
      ],
    },
    include: { client: true, barber: true, service: true },
    take: 50,
  });

  for (const b of completedBookings) {
    const ok = await sendIdempotentNotification({
      bookingId: b.id,
      type: NotificationType.REVIEW_REQUEST,
      chatId: b.client.telegramChatId,
      text: `🙏 Спасибо, что посетили NOIR BLADE!\nКак прошла стрижка у ${b.barber.name}? Поставьте оценку:`,
      replyMarkup: ratingKeyboard(b.id),
      sendMessage: sendFn,
    });
    if (ok) sentReviews++;
  }

  return NextResponse.json({
    ok: true,
    sent: { reminder24h: sent24h, reminder1h: sent1h, reviewRequest: sentReviews },
  });
}
