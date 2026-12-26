import { Bot } from "grammy";
import { BookingSource, BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { cancelBooking, createBooking } from "@/lib/booking-service";
import { getAvailableSlots } from "@/lib/slots";
import { formatDateRu, formatDateTimeShop, formatPrice, shopLocalToUtc } from "@/lib/format";
import { aiAlternativeKeyboard, mainMenuKeyboard, paycomButtonKeyboard } from "./keyboards";
import { handlePreCheckoutQuery, handleSuccessfulPayment, sendPaycomInvoice } from "./payments";
import { runAiBookingAgent } from "@/lib/ai/agent";
import {
  cancelDemoBooking,
  confirmDemoBooking,
  createDemoBooking,
  findDemoBookingByToken,
  getDemoSlots,
  listDemoBookingsByChat,
} from "./demo-store";

let cachedBot: Bot | null = null;

export function getTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  if (cachedBot) return cachedBot;

  const bot = new Bot(token);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://example.com";
  const miniAppUrl = `${appUrl}/tg`;

  // /start + deep link booking_<token>
  bot.command("start", async (ctx) => {
    const payload = ctx.match?.trim();
    const chatId = String(ctx.chat.id);

    if (payload && payload.startsWith("booking_")) {
      const bookingToken = payload.replace("booking_", "");
      if (!process.env.DATABASE_URL) {
        const demoBooking = findDemoBookingByToken(bookingToken);
        if (demoBooking) {
          await ctx.reply(
            `✅ Запись привязана (демо-режим)!\n\n` +
              `✂️ ${demoBooking.serviceName}\n` +
              `👤 ${demoBooking.barberName}\n` +
              `📅 ${formatDateRu(demoBooking.date)}, ${demoBooking.time}`,
            { reply_markup: paycomButtonKeyboard(demoBooking.id) }
          );
          return;
        }
        await ctx.reply(
          `🔗 Демо-режим: после подключения БД Neon записи с сайта (${bookingToken}) будут автоматически привязываться к вашему Telegram.\n\n` +
            `А пока можете записаться прямо здесь — напишите, например:\n«Завтра в 15:00 к Азизу на стрижку».`,
          { reply_markup: mainMenuKeyboard(miniAppUrl) }
        );
        return;
      }

      const booking = await prisma.booking.findUnique({
        where: { token: bookingToken },
        include: { client: true, barber: true, service: true },
      });

      if (booking) {
        await prisma.client.update({
          where: { id: booking.clientId },
          data: {
            telegramChatId: chatId,
            telegramUsername: ctx.from?.username ?? undefined,
          },
        });

        await ctx.reply(
          `✅ Запись привязана к вашему Telegram!\n\n` +
            `✂️ ${booking.service.name}\n` +
            `👤 ${booking.barber.name}\n` +
            `📅 ${formatDateTimeShop(booking.startsAt)}\n` +
            `Мы напомним за 24 часа и за 1 час до визита.`,
          {
            reply_markup: paycomButtonKeyboard(booking.id),
          }
        );
        return;
      }
    }

    await ctx.reply(
      `Добро пожаловать в NOIR BLADE!\n\n` +
        `Вы можете записаться через Mini App или написать мне обычным текстом — например:\n` +
        `«Хочу завтра в 15:00 на стрижку к Азизу».`,
      { reply_markup: mainMenuKeyboard(miniAppUrl) }
    );
  });

  bot.hears("✂️ Записаться", async (ctx) => {
    await ctx.reply(
      `✂️ Быстрая запись:\n\n` +
        `• Напишите мне обычным текстом — например: «Завтра в 15:00 к Азизу на стрижку».\n` +
        `• Или откройте веб-интерфейс Mini App локально: ${miniAppUrl}\n\n` +
        `ℹ️ Встроенная кнопка Mini App внутри Telegram заработает автоматически после деплоя на HTTPS-домен (Vercel).`
    );
  });

  bot.hears("🤖 Записаться через ИИ", async (ctx) => {
    await ctx.reply(
      "Напишите, какая услуга, мастер, день и время вас интересуют.\n" +
        "Например: «Завтра в 16:00 к Азизу на стрижку»."
    );
  });

  bot.hears("📅 Мои записи", async (ctx) => {
    const chatId = String(ctx.chat.id);
    if (!process.env.DATABASE_URL) {
      const demoBookings = listDemoBookingsByChat(chatId);
      if (demoBookings.length === 0) {
        await ctx.reply("У вас пока нет активных записей (демо-режим). Напишите, например: «Завтра в 15:00 к Азизу на стрижку».");
        return;
      }
      for (const b of demoBookings) {
        await ctx.reply(
          `✂️ ${b.serviceName}\n👤 ${b.barberName}\n📅 ${formatDateRu(b.date)}, ${b.time}\n💳 Оплата: ${b.paymentStatus}`,
          { reply_markup: paycomButtonKeyboard(b.id) }
        );
      }
      return;
    }

    const client = await prisma.client.findUnique({
      where: { telegramChatId: chatId },
      include: {
        bookings: {
          where: { status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] } },
          orderBy: { startsAt: "asc" },
          include: { barber: true, service: true },
          take: 5,
        },
      },
    });

    if (!client || client.bookings.length === 0) {
      await ctx.reply("У вас пока нет активных записей.");
      return;
    }

    for (const b of client.bookings) {
      await ctx.reply(
        `✂️ ${b.service.name}\n👤 ${b.barber.name}\n📅 ${formatDateTimeShop(b.startsAt)}\n💳 Оплата: ${b.paymentStatus}`,
        { reply_markup: paycomButtonKeyboard(b.id) }
      );
    }
  });

  bot.hears("📍 Контакты", async (ctx) => {
    await ctx.reply(
      "📍 г. Ташкент, ул. Амира Темура, 108\n" +
        "🕒 Ежедневно 10:00 — 21:00\n" +
        "📞 +998 71 200 10 20"
    );
  });

  // Callback buttons
  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const chatId = String(ctx.chat?.id ?? "");

    try {
      if (data.startsWith("bk_confirm:")) {
        const bookingId = data.split(":")[1];
        if (!process.env.DATABASE_URL) {
          confirmDemoBooking(bookingId);
        } else {
          await prisma.booking.update({
            where: { id: bookingId },
            data: { status: BookingStatus.CONFIRMED },
          });
        }
        await ctx.answerCallbackQuery("Визит подтверждён!");
        await ctx.reply("✅ Спасибо, ждём вас в NOIR BLADE!");
        return;
      }

      if (data.startsWith("bk_cancel:")) {
        const bookingId = data.split(":")[1];
        if (!process.env.DATABASE_URL) {
          cancelDemoBooking(bookingId);
        } else {
          await cancelBooking(bookingId, "Отменено клиентом через Telegram");
        }
        await ctx.answerCallbackQuery("Запись отменена");
        await ctx.reply("❌ Ваша запись отменена.");
        return;
      }

      if (data.startsWith("pay_paycom:")) {
        const bookingId = data.split(":")[1];
        const res = await sendPaycomInvoice(bot, chatId, bookingId);
        await ctx.answerCallbackQuery(res.ok ? "Открываю счёт Paycom" : res.error);
        if (!res.ok && res.error) await ctx.reply(res.error);
        return;
      }

      if (data.startsWith("rev:")) {
        const [, bookingId, ratingStr] = data.split(":");
        const rating = Number(ratingStr);
        if (process.env.DATABASE_URL) {
          const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
          if (booking) {
            await prisma.review.upsert({
              where: { bookingId: booking.id },
              update: { rating },
              create: {
                bookingId: booking.id,
                clientId: booking.clientId,
                barberId: booking.barberId,
                rating,
                comment: "Оценка через Telegram-бота",
                isPublished: true,
              },
            });
          }
        }
        await ctx.answerCallbackQuery(`Спасибо за оценку ${rating}★!`);
        await ctx.reply(`Спасибо за вашу оценку ${rating}★! При желании напишите короткий комментарий.`);
        return;
      }

      if (data.startsWith("ai_slot:") || data.startsWith("ai_barber:")) {
        const [, barberId, serviceId, date, time] = data.split(":");
        if (!process.env.DATABASE_URL) {
          const booking = createDemoBooking({
            chatId,
            clientName: ctx.from.first_name || "Клиент Telegram",
            barberId,
            serviceId,
            date,
            time,
          });
          await ctx.answerCallbackQuery("Запись оформлена!");
          await ctx.reply(
            `✅ Вы записаны (демо-режим)!\n✂️ ${booking.serviceName}\n👤 ${booking.barberName}\n📅 ${formatDateRu(date)}, ${time}\n💵 ${formatPrice(booking.price)}`,
            { reply_markup: paycomButtonKeyboard(booking.id) }
          );
          return;
        }

        const startsAt = shopLocalToUtc(date, time);
        const { booking } = await createBooking({
          barberId,
          serviceId,
          startsAt,
          clientName: ctx.from.first_name || "Клиент Telegram",
          clientPhone: "Telegram",
          source: BookingSource.TELEGRAM_AI_BOT,
          telegramChatId: chatId,
        });
        await ctx.answerCallbackQuery("Запись оформлена!");
        await ctx.reply(
          `✅ Вы записаны!\n✂️ ${booking.service.name}\n👤 ${booking.barber.name}\n📅 ${formatDateRu(date)}, ${time}\n💵 ${formatPrice(booking.price)}`,
          { reply_markup: paycomButtonKeyboard(booking.id) }
        );
        return;
      }

      if (data.startsWith("ai_date:")) {
        const [, barberId, serviceId, date] = data.split(":");
        if (!process.env.DATABASE_URL) {
          const avail = getDemoSlots(barberId, date);
          await ctx.answerCallbackQuery();
          await ctx.reply(`Свободные окна на ${formatDateRu(date)}:`, {
            reply_markup: aiAlternativeKeyboard({
              barberId,
              serviceId,
              date,
              time: avail.slots[0] || "15:00",
              otherSlots: avail.slots.slice(0, 6),
              otherDates: [],
              otherBarbers: [],
            }),
          });
          return;
        }

        const avail = await getAvailableSlots(barberId, serviceId, date);
        await ctx.answerCallbackQuery();
        await ctx.reply(
          `Свободные окна на ${formatDateRu(date)}:`,
          {
            reply_markup: aiAlternativeKeyboard({
              barberId,
              serviceId,
              date,
              time: avail.slots[0]?.time || "15:00",
              otherSlots: avail.slots.slice(0, 6).map((s) => s.time),
              otherDates: [],
              otherBarbers: [],
            }),
          }
        );
        return;
      }

      await ctx.answerCallbackQuery();
    } catch (err) {
      console.error("Callback error:", err);
      await ctx.answerCallbackQuery("Не удалось выполнить действие. Выберите другое время.");
    }
  });

  // Telegram Payments (Paycom)
  bot.on("pre_checkout_query", async (ctx) => {
    const check = await handlePreCheckoutQuery(
      ctx.preCheckoutQuery.invoice_payload,
      ctx.preCheckoutQuery.total_amount
    );
    if (check.ok) {
      await ctx.answerPreCheckoutQuery(true);
    } else {
      await ctx.answerPreCheckoutQuery(false, {
        error_message: check.errorMessage || "Платёж отклонён",
      });
    }
  });

  bot.on("message:successful_payment", async (ctx) => {
    const sp = ctx.message.successful_payment;
    await handleSuccessfulPayment(bot, {
      payload: sp.invoice_payload,
      telegramPaymentChargeId: sp.telegram_payment_charge_id,
      providerPaymentChargeId: sp.provider_payment_charge_id,
      rawPayload: sp,
    });
  });

  // AI booking handler for natural language text
  bot.on("message:text", async (ctx) => {
    if (ctx.message.text.startsWith("/")) return;
    try {
      const reply = await runAiBookingAgent({
        chatId: String(ctx.chat.id),
        userName: ctx.from.first_name || "Клиент",
        text: ctx.message.text,
      });
      await ctx.reply(reply.text, { reply_markup: reply.replyMarkup });
    } catch (err) {
      console.error("AI agent error:", err);
      await ctx.reply(
        "Не удалось автоматически подобрать слот. Откройте Mini App или попробуйте уточнить дату и время.",
        { reply_markup: mainMenuKeyboard(miniAppUrl) }
      );
    }
  });

  cachedBot = bot;
  return bot;
}
