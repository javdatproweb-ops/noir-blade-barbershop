import { NotificationStatus, NotificationType } from "@prisma/client";
import type { InlineKeyboard } from "grammy";
import { prisma } from "@/lib/db";

/**
 * Идемпотентная отправка Telegram-уведомлений с защитой от дублей
 * через уникальное ограничение NotificationLog (bookingId, type).
 */
export async function sendIdempotentNotification(params: {
  bookingId: string;
  type: NotificationType;
  chatId: string | null | undefined;
  text: string;
  replyMarkup?: InlineKeyboard;
  sendMessage: (chatId: string, text: string, replyMarkup?: InlineKeyboard) => Promise<void>;
}): Promise<boolean> {
  if (!params.chatId) return false;

  const existing = await prisma.notificationLog.findUnique({
    where: {
      bookingId_type: {
        bookingId: params.bookingId,
        type: params.type,
      },
    },
  });
  if (existing) return false;

  try {
    await params.sendMessage(params.chatId, params.text, params.replyMarkup);
    await prisma.notificationLog.create({
      data: {
        bookingId: params.bookingId,
        type: params.type,
        status: NotificationStatus.SENT,
      },
    });
    return true;
  } catch (err) {
    await prisma.notificationLog.create({
      data: {
        bookingId: params.bookingId,
        type: params.type,
        status: NotificationStatus.FAILED,
        error: err instanceof Error ? err.message : "Unknown Telegram error",
      },
    });
    return false;
  }
}
