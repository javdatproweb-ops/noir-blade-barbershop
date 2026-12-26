import crypto from "crypto";
import { BookingStatus, NotificationType, PaymentStatus } from "@prisma/client";
import type { Bot } from "grammy";
import { prisma } from "@/lib/db";
import { formatDateTimeShop, formatPrice } from "@/lib/format";
import { sendIdempotentNotification } from "./notifications";

/**
 * Отправка счёта на оплату через Telegram Payments API (Paycom / Payme).
 * Важно: Telegram ожидает сумму в минимальных единицах (для UZS — тийины, т.е. price * 100).
 */
export async function sendPaycomInvoice(
  bot: Bot,
  chatId: string | number,
  bookingId: string
): Promise<{ ok: boolean; error?: string }> {
  const providerToken = process.env.PAYCOM_PROVIDER_TOKEN;
  if (!providerToken) {
    return {
      ok: false,
      error: "Оплата Paycom ещё не настроена (отсутствует PAYCOM_PROVIDER_TOKEN).",
    };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { barber: true, service: true, client: true },
  });
  if (!booking) {
    return { ok: false, error: "Запись не найдена" };
  }
  if (booking.paymentStatus === PaymentStatus.PAID) {
    return { ok: false, error: "Эта запись уже оплачена" };
  }

  const payload = `pay_${booking.id}_${crypto.randomBytes(4).toString("hex")}`;

  await prisma.payment.upsert({
    where: { bookingId: booking.id },
    update: {
      invoicePayload: payload,
      amount: booking.price,
      status: PaymentStatus.PENDING,
    },
    create: {
      bookingId: booking.id,
      provider: "PAYCOM",
      amount: booking.price,
      currency: "UZS",
      status: PaymentStatus.PENDING,
      invoicePayload: payload,
    },
  });

  await prisma.booking.update({
    where: { id: booking.id },
    data: { paymentStatus: PaymentStatus.PENDING },
  });

  await bot.api.sendInvoice(
    chatId,
    `${booking.service.name} — NOIR BLADE`,
    `Мастер: ${booking.barber.name}\nВремя: ${formatDateTimeShop(booking.startsAt)}`,
    payload,
    "UZS",
    [
      {
        label: booking.service.name,
        amount: booking.price * 100, // тийины
      },
    ],
    {
      provider_token: providerToken,
      need_phone_number: false,
    }
  );

  return { ok: true };
}

export async function handlePreCheckoutQuery(
  payload: string,
  totalAmountMinor: number
): Promise<{ ok: boolean; errorMessage?: string }> {
  const payment = await prisma.payment.findUnique({
    where: { invoicePayload: payload },
    include: { booking: true },
  });

  if (!payment || !payment.booking) {
    return { ok: false, errorMessage: "Платёж или запись не найдены." };
  }
  if (
    payment.booking.status !== BookingStatus.PENDING &&
    payment.booking.status !== BookingStatus.CONFIRMED
  ) {
    return { ok: false, errorMessage: "Запись уже отменена или завершена." };
  }
  if (totalAmountMinor !== payment.amount * 100) {
    return { ok: false, errorMessage: "Сумма оплаты не совпадает со стоимостью услуги." };
  }

  return { ok: true };
}

export async function handleSuccessfulPayment(
  bot: Bot,
  params: {
    payload: string;
    telegramPaymentChargeId: string;
    providerPaymentChargeId: string;
    rawPayload: unknown;
  }
): Promise<void> {
  const payment = await prisma.payment.findUnique({
    where: { invoicePayload: params.payload },
    include: {
      booking: {
        include: { barber: true, service: true, client: true },
      },
    },
  });
  if (!payment) return;

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.PAID,
        telegramPaymentChargeId: params.telegramPaymentChargeId,
        providerPaymentChargeId: params.providerPaymentChargeId,
        rawPayload: params.rawPayload as object,
        paidAt: new Date(),
      },
    }),
    prisma.booking.update({
      where: { id: payment.bookingId },
      data: {
        paymentStatus: PaymentStatus.PAID,
        status: BookingStatus.CONFIRMED,
      },
    }),
  ]);

  const b = payment.booking;
  const text =
    `✅ Оплата через Paycom успешно получена!\n\n` +
    `✂️ Услуга: ${b.service.name}\n` +
    `👤 Мастер: ${b.barber.name}\n` +
    `📅 Время: ${formatDateTimeShop(b.startsAt)}\n` +
    `💳 Сумма: ${formatPrice(payment.amount)}`;

  await sendIdempotentNotification({
    bookingId: b.id,
    type: NotificationType.PAYMENT_SUCCEEDED,
    chatId: b.client.telegramChatId,
    text,
    sendMessage: async (cid, msg) => {
      await bot.api.sendMessage(cid, msg);
    },
  });

  if (b.barber.telegramChatId) {
    await sendIdempotentNotification({
      bookingId: b.id,
      type: NotificationType.BARBER_NEW,
      chatId: b.barber.telegramChatId,
      text: `💰 Новая оплаченная запись (Paycom):\n${b.client.name} (${b.client.phone})\n${b.service.name}\n${formatDateTimeShop(b.startsAt)}`,
      sendMessage: async (cid, msg) => {
        await bot.api.sendMessage(cid, msg);
      },
    });
  }
}
