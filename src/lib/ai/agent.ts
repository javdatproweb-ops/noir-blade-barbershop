import type { InlineKeyboard } from "grammy";
import { BookingSource } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  findAlternativeBarbersForTime,
  findNextAvailableDates,
  getAvailableSlots,
} from "@/lib/slots";
import { createBooking } from "@/lib/booking-service";
import { addDaysToDateKey, formatDateRu, formatPrice, shopLocalToUtc, toDateKeyShop } from "@/lib/format";
import { aiAlternativeKeyboard, paycomButtonKeyboard } from "../telegram/keyboards";
import { MOCK_BARBERS, MOCK_SERVICES } from "@/lib/mock-data";
import {
  createDemoBooking,
  findDemoAlternativeBarbers,
  findDemoNextDates,
  getDemoSlots,
} from "../telegram/demo-store";

export interface AiAgentReply {
  text: string;
  replyMarkup?: InlineKeyboard;
}

function parseRequestedDate(text: string): string {
  const lower = text.toLowerCase();
  const today = toDateKeyShop(new Date());
  if (lower.includes("послезавтра")) return addDaysToDateKey(today, 2);
  if (lower.includes("завтра")) return addDaysToDateKey(today, 1);
  const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) return dateMatch[1];
  return today;
}

function parseRequestedTime(text: string): string | null {
  const match = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
  const hourOnly = text.match(/\bв\s*([01]?\d|2[0-3])\b/i);
  if (hourOnly) return `${hourOnly[1].padStart(2, "0")}:00`;
  return null;
}

/**
 * ИИ-агент для записи через Telegram-бота.
 * - Подбирает услугу, мастера, дату и время из текста клиента.
 * - Если слот свободен -> создаёт запись и отправляет сообщение об успехе + кнопку оплаты Paycom.
 * - Если занято или выходной -> присылает сообщение с inline-кнопками выбора
 *   другого времени, другого дня или другого мастера.
 */
export async function runAiBookingAgent(params: {
  chatId: string;
  userName: string;
  text: string;
}): Promise<AiAgentReply> {
  const lower = params.text.toLowerCase();

  if (!process.env.DATABASE_URL) {
    const matchedBarber =
      MOCK_BARBERS.find((b) => lower.includes(b.name.toLowerCase().split(" ")[0])) ??
      MOCK_BARBERS[0];
    const matchedService =
      MOCK_SERVICES.find((s) => lower.includes(s.name.toLowerCase().split(" ")[0])) ??
      MOCK_SERVICES[0];

    const date = parseRequestedDate(params.text);
    const requestedTime = parseRequestedTime(params.text);
    const availability = getDemoSlots(matchedBarber.id, date);

    if (availability.unavailableReason === "DAY_OFF" || availability.slots.length === 0) {
      const otherDates = findDemoNextDates(matchedBarber.id, date, 2);
      const otherBarbers = requestedTime
        ? findDemoAlternativeBarbers(date, requestedTime, matchedBarber.id)
        : [];
      return {
        text:
          `😔 У мастера ${matchedBarber.name} на ${formatDateRu(date)} — выходной или нет свободных окон.\n` +
          `Выберите другой день или другого мастера кнопками ниже:`,
        replyMarkup: aiAlternativeKeyboard({
          barberId: matchedBarber.id,
          serviceId: matchedService.id,
          date,
          time: requestedTime || "15:00",
          otherSlots: [],
          otherDates: otherDates.map((d) => ({ date: d.date, label: formatDateRu(d.date) })),
          otherBarbers,
        }),
      };
    }

    if (requestedTime && !availability.slots.includes(requestedTime)) {
      const otherDates = findDemoNextDates(matchedBarber.id, date, 2);
      const otherBarbers = findDemoAlternativeBarbers(date, requestedTime, matchedBarber.id);
      return {
        text:
          `⏰ Время ${requestedTime} у ${matchedBarber.name} (${formatDateRu(date)}) занято или недоступно.\n` +
          `Выберите другое время, другой день или другого мастера:`,
        replyMarkup: aiAlternativeKeyboard({
          barberId: matchedBarber.id,
          serviceId: matchedService.id,
          date,
          time: requestedTime,
          otherSlots: availability.slots.slice(0, 4),
          otherDates: otherDates.map((d) => ({ date: d.date, label: formatDateRu(d.date) })),
          otherBarbers,
        }),
      };
    }

    if (!requestedTime) {
      const price =
        matchedBarber.grade === "TOP" ? matchedService.price + 40000 : matchedService.price;
      return {
        text:
          `🤖 Подобрал для вас (демо-режим):\n` +
          `✂️ ${matchedService.name} — ${formatPrice(price)}\n` +
          `👤 Мастер: ${matchedBarber.name}\n` +
          `📅 Дата: ${formatDateRu(date)}\n\n` +
          `Выберите удобное время:`,
        replyMarkup: aiAlternativeKeyboard({
          barberId: matchedBarber.id,
          serviceId: matchedService.id,
          date,
          time: availability.slots[0],
          otherSlots: availability.slots.slice(0, 4),
          otherDates: [],
          otherBarbers: [],
        }),
      };
    }

    const booking = createDemoBooking({
      chatId: params.chatId,
      clientName: params.userName || "Клиент Telegram",
      barberId: matchedBarber.id,
      serviceId: matchedService.id,
      date,
      time: requestedTime,
    });

    return {
      text:
        `✅ Запись успешно создана (демо-режим)!\n\n` +
        `✂️ Услуга: ${booking.serviceName}\n` +
        `👤 Мастер: ${booking.barberName}\n` +
        `📅 Дата и время: ${formatDateRu(date)}, ${requestedTime}\n` +
        `💵 Стоимость: ${formatPrice(booking.price)}\n\n` +
        `После подключения PAYCOM_PROVIDER_TOKEN здесь откроется оплата Paycom:`,
      replyMarkup: paycomButtonKeyboard(booking.id),
    };
  }

  const [barbers, services] = await Promise.all([
    prisma.barber.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  if (barbers.length === 0 || services.length === 0) {
    return {
      text: "К сожалению, список мастеров и услуг временно недоступен. Попробуйте чуть позже.",
    };
  }

  const matchedBarber =
    barbers.find((b) => lower.includes(b.name.toLowerCase().split(" ")[0])) ?? barbers[0];
  const matchedService =
    services.find((s) => lower.includes(s.name.toLowerCase().split(" ")[0])) ?? services[0];

  const date = parseRequestedDate(params.text);
  const requestedTime = parseRequestedTime(params.text);

  const availability = await getAvailableSlots(matchedBarber.id, matchedService.id, date);

  // Выходной, отпуск, больничный или нет окон
  if (
    availability.unavailableReason === "DAY_OFF" ||
    availability.unavailableReason === "VACATION" ||
    availability.unavailableReason === "SICK_LEAVE" ||
    availability.unavailableReason === "NON_WORKING_DAY" ||
    availability.slots.length === 0
  ) {
    const [otherDates, otherBarbers] = await Promise.all([
      findNextAvailableDates(matchedBarber.id, matchedService.id, date, 2),
      requestedTime
        ? findAlternativeBarbersForTime(matchedService.id, date, requestedTime, matchedBarber.id)
        : Promise.resolve([]),
    ]);

    const reasonText =
      availability.unavailableReason === "VACATION"
        ? "в отпуске"
        : availability.unavailableReason === "SICK_LEAVE"
        ? "на больничном"
        : "выходной";

    return {
      text:
        `😔 У мастера ${matchedBarber.name} на ${formatDateRu(date)} — ${reasonText}.\n` +
        `Выберите другой день или другого мастера кнопками ниже:`,
      replyMarkup: aiAlternativeKeyboard({
        barberId: matchedBarber.id,
        serviceId: matchedService.id,
        date,
        time: requestedTime || "15:00",
        otherSlots: [],
        otherDates: otherDates.map((d) => ({ date: d.date, label: formatDateRu(d.date) })),
        otherBarbers: otherBarbers.map((b) => ({ barberId: b.barberId, name: b.name })),
      }),
    };
  }

  // Если время указано, но занято — предлагаем альтернативы inline-кнопками
  if (requestedTime && !availability.slots.some((s) => s.time === requestedTime)) {
    const [otherDates, otherBarbers] = await Promise.all([
      findNextAvailableDates(matchedBarber.id, matchedService.id, date, 2),
      findAlternativeBarbersForTime(matchedService.id, date, requestedTime, matchedBarber.id),
    ]);

    return {
      text:
        `⏰ Время ${requestedTime} у ${matchedBarber.name} (${formatDateRu(date)}) уже занято.\n` +
        `Выберите другое время, другой день или другого мастера:`,
      replyMarkup: aiAlternativeKeyboard({
        barberId: matchedBarber.id,
        serviceId: matchedService.id,
        date,
        time: requestedTime,
        otherSlots: availability.slots.slice(0, 4).map((s) => s.time),
        otherDates: otherDates.map((d) => ({ date: d.date, label: formatDateRu(d.date) })),
        otherBarbers: otherBarbers.map((b) => ({ barberId: b.barberId, name: b.name })),
      }),
    };
  }

  // Если время не указано — показываем ближайшие свободные слоты
  if (!requestedTime) {
    return {
      text:
        `🤖 Подобрал для вас:\n` +
        `✂️ ${matchedService.name} — ${formatPrice(matchedService.price)}\n` +
        `👤 Мастер: ${matchedBarber.name}\n` +
        `📅 Дата: ${formatDateRu(date)}\n\n` +
        `Выберите удобное время:`,
      replyMarkup: aiAlternativeKeyboard({
        barberId: matchedBarber.id,
        serviceId: matchedService.id,
        date,
        time: availability.slots[0].time,
        otherSlots: availability.slots.slice(0, 4).map((s) => s.time),
        otherDates: [],
        otherBarbers: [],
      }),
    };
  }

  // Слот свободен — оформляем запись!
  const startsAt = shopLocalToUtc(date, requestedTime);
  const { booking } = await createBooking({
    barberId: matchedBarber.id,
    serviceId: matchedService.id,
    startsAt,
    clientName: params.userName || "Клиент Telegram",
    clientPhone: "Telegram",
    source: BookingSource.TELEGRAM_AI_BOT,
    telegramChatId: params.chatId,
  });

  await prisma.botConversation.upsert({
    where: { telegramChatId: params.chatId },
    update: { state: { lastBookingId: booking.id, updatedAt: new Date().toISOString() } },
    create: { telegramChatId: params.chatId, state: { lastBookingId: booking.id } },
  });

  return {
    text:
      `✅ Запись успешно создана!\n\n` +
      `✂️ Услуга: ${booking.service.name}\n` +
      `👤 Мастер: ${booking.barber.name}\n` +
      `📅 Дата и время: ${formatDateRu(date)}, ${requestedTime}\n` +
      `💵 Стоимость: ${formatPrice(booking.price)}\n\n` +
      `Вы можете оплатить визит онлайн через Paycom прямо сейчас:`,
    replyMarkup: paycomButtonKeyboard(booking.id),
  };
}
